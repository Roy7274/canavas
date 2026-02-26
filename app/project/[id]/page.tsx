'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { LeftToolbar } from '@/components/LeftToolbar'
import { Canvas } from '@/components/Canvas'
import { RightChat } from '@/components/RightChat'
import { ImageGeneratorPanel } from '@/components/ImageGeneratorPanel'
import { VideoGeneratorPanel } from '@/components/VideoGeneratorPanel'
import { ContextMenu, type ContextMenuState } from '@/components/ContextMenu'
import { AssetTopBar } from '@/components/AssetTopBar'
import type { CanvasAsset, Viewport, Tool, ChatMessage } from '@/lib/types'
import { getProjects, updateProject } from '@/lib/projects'
import { getCanvasAssets, saveCanvasAssets, getViewport, saveViewport } from '@/lib/canvas-store'
import { generateId } from '@/lib/utils'
import { getChatMessages, saveChatMessages, addChatMessage } from '@/lib/chat-store'
import type { AnchorRect } from '@/components/ImageGeneratorPanel'

const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, scale: 1 }

// Placeholder image for mock generation
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect fill="%23e5e7eb" width="400" height="400"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="18">生成的图片</text></svg>'
  )

const PLACEHOLDER_VIDEO = '' // no real video; we'll show a div

export default function ProjectPage() {
  const params = useParams()
  const projectId = params.id as string
  const [projectName, setProjectName] = useState('')
  const [assets, setAssets] = useState<CanvasAsset[]>([])
  const [viewport, setViewport] = useState<Viewport>(DEFAULT_VIEWPORT)
  const [tool, setTool] = useState<Tool>('select')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [openPanel, setOpenPanel] = useState<'image' | 'video' | null>(null)
  /** 当前正在配置的占位块 id（画布上先出现的块，配置面板在其下方） */
  const [configuringAssetId, setConfiguringAssetId] = useState<string | null>(null)
  const [plusMenuOpen, setPlusMenuOpen] = useState(false)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [mounted, setMounted] = useState(false)
  const uploadImageRef = useRef<HTMLInputElement>(null)
  const uploadVideoRef = useRef<HTMLInputElement>(null)
  const canvasWrapperRef = useRef<HTMLDivElement>(null)
  const [panelAnchorRect, setPanelAnchorRect] = useState<AnchorRect | null>(null)

  useEffect(() => {
    const projects = getProjects()
    const p = projects.find((x) => x.id === projectId)
    if (p) setProjectName(p.name)
    setAssets(getCanvasAssets(projectId))
    const v = getViewport(projectId)
    if (v) setViewport(v)
    setMessages(getChatMessages(projectId))
    setMounted(true)
  }, [projectId])

  useEffect(() => {
    if (!mounted) return
    saveCanvasAssets(projectId, assets)
    updateProject(projectId)
  }, [projectId, assets, mounted])

  useEffect(() => {
    if (!mounted) return
    saveViewport(projectId, viewport)
  }, [projectId, viewport, mounted])

  // 配置面板锚点：放在占位块下方，随 viewport/资产 更新
  useEffect(() => {
    if (!configuringAssetId || !canvasWrapperRef.current) {
      setPanelAnchorRect(null)
      return
    }
    const asset = assets.find((a) => a.id === configuringAssetId)
    if (!asset) return
    const rect = canvasWrapperRef.current.getBoundingClientRect()
    setPanelAnchorRect({
      left: rect.left + rect.width / 2 + viewport.x + asset.x * viewport.scale,
      top: rect.top + rect.height / 2 + viewport.y + asset.y * viewport.scale,
      width: asset.width * viewport.scale,
      height: asset.height * viewport.scale,
    })
  }, [configuringAssetId, assets, viewport, mounted])

  const handleAddAsset = useCallback((asset: Omit<CanvasAsset, 'id'>) => {
    const id = generateId()
    setAssets((prev) => [...prev, { ...asset, id }])
    return id
  }, [])

  const handleUploadImage = useCallback(
    (file: File) => {
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        const w = Math.min(400, img.width)
        const h = Math.min(400, (img.height * w) / img.width)
        handleAddAsset({
          type: 'image',
          x: 100,
          y: 100,
          width: w,
          height: h,
          src: url,
        })
        URL.revokeObjectURL(url)
      }
      img.src = url
    },
    [handleAddAsset]
  )

  const handleUploadVideo = useCallback(
    (file: File) => {
      const url = URL.createObjectURL(file)
      handleAddAsset({
        type: 'video',
        x: 100,
        y: 100,
        width: 400,
        height: 224,
        src: url,
      })
    },
    [handleAddAsset]
  )

  const handleAddFrame = useCallback(() => {
    handleAddAsset({
      type: 'frame',
      x: 200,
      y: 200,
      width: 400,
      height: 300,
    })
    setPlusMenuOpen(false)
  }, [handleAddAsset])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const key = e.key.toLowerCase()
      if (key === 'v') setTool('select')
      else if (key === 'h') setTool('hand')
      else if (key === 'm') setTool('mark')
      else if (key === 'f') {
        e.preventDefault()
        handleAddFrame()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleAddFrame])

  const handleImageGenerate = useCallback(
    (opts: {
      model: string
      resolution: string
      aspectRatio: { w: number; h: number }
      prompt: string
      referenceDataUrl?: string
    }) => {
      if (configuringAssetId) {
        const asset = assets.find((a) => a.id === configuringAssetId)
        if (asset && asset.type === 'image') {
          setAssets((prev) =>
            prev.map((a) => (a.id === configuringAssetId ? { ...a, src: PLACEHOLDER_IMAGE } : a))
          )
        }
        setConfiguringAssetId(null)
        setOpenPanel(null)
      }
      addChatMessage(projectId, {
        role: 'assistant',
        content: `已根据「${opts.prompt}」生成图片（模型: ${opts.model}，${opts.resolution}）。`,
      })
      setMessages(getChatMessages(projectId))
    },
    [projectId, configuringAssetId, assets]
  )

  const handleVideoGenerate = useCallback(
    (opts: { duration: string; resolution: string; aspectRatio: string; prompt: string }) => {
      if (configuringAssetId) {
        setConfiguringAssetId(null)
        setOpenPanel(null)
      }
      addChatMessage(projectId, {
        role: 'assistant',
        content: `已根据「${opts.prompt}」生成视频（${opts.duration}s，${opts.resolution}，${opts.aspectRatio}）。`,
      })
      setMessages(getChatMessages(projectId))
    },
    [projectId, configuringAssetId]
  )

  /** 更新正在配置的占位块尺寸（随宽高比变化） */
  const handleImageAspectRatioChange = useCallback(
    (w: number, h: number) => {
      if (!configuringAssetId) return
      const max = 360
      const scale = Math.min(max / w, max / h, 1)
      const nw = Math.round(w * scale)
      const nh = Math.round(h * scale)
      setAssets((prev) =>
        prev.map((a) =>
          a.id === configuringAssetId && (a.type === 'image' || a.type === 'video')
            ? { ...a, width: nw, height: nh }
            : a
        )
      )
    },
    [configuringAssetId]
  )

  const handleVideoAspectRatioChange = useCallback(
    (w: number, h: number) => {
      if (!configuringAssetId) return
      setAssets((prev) =>
        prev.map((a) =>
          a.id === configuringAssetId && a.type === 'video' ? { ...a, width: w, height: h } : a
        )
      )
    },
    [configuringAssetId]
  )

  /** 关闭配置面板：取消时删除占位块 */
  const handleCloseImagePanel = useCallback(() => {
    if (configuringAssetId) {
      setAssets((prev) => prev.filter((a) => a.id !== configuringAssetId))
      setSelectedIds((prev) => prev.filter((id) => id !== configuringAssetId))
      setConfiguringAssetId(null)
    }
    setOpenPanel(null)
  }, [configuringAssetId])

  const handleCloseVideoPanel = useCallback(() => {
    if (configuringAssetId) {
      setAssets((prev) => prev.filter((a) => a.id !== configuringAssetId))
      setSelectedIds((prev) => prev.filter((id) => id !== configuringAssetId))
      setConfiguringAssetId(null)
    }
    setOpenPanel(null)
  }, [configuringAssetId])

  const handleSendMessage = useCallback(
    (content: string) => {
      addChatMessage(projectId, { role: 'user', content })
      addChatMessage(projectId, {
        role: 'assistant',
        content:
          '已收到你的描述。原型中暂不调用真实生成接口，你可以在左侧使用「图片生成」或「视频生成」工具，或上传文件到画布。',
      })
      setMessages(getChatMessages(projectId))
    },
    [projectId]
  )

  const handleDeleteAsset = useCallback(
    (id: string) => {
      setAssets((prev) => prev.filter((a) => a.id !== id))
      setSelectedIds((prev) => prev.filter((x) => x !== id))
      if (id === configuringAssetId) {
        setConfiguringAssetId(null)
        setOpenPanel(null)
      }
      setContextMenu(null)
    },
    [configuringAssetId]
  )

  const handleExportAsset = useCallback(
    (id: string) => {
      const asset = assets.find((a) => a.id === id)
      if (!asset || (asset.type !== 'image' && asset.type !== 'video')) return
      if (asset.type === 'image' && asset.src?.startsWith('data:')) {
        const a = document.createElement('a')
        a.href = asset.src
        a.download = `asset-${id}.png`
        a.click()
      }
      setContextMenu(null)
    },
    [assets]
  )

  const handleAddToChat = useCallback(
    (id: string) => {
      addChatMessage(projectId, {
        role: 'user',
        content: '[已添加画布资产到对话]',
        assetIds: [id],
      })
      setMessages(getChatMessages(projectId))
      setContextMenu(null)
    },
    [projectId]
  )

  const referenceOptions = assets
    .filter((a) => a.type === 'image' && a.src)
    .map((a) => ({ id: a.id, thumb: a.src! }))

  const getReferenceDataUrl = useCallback(
    (id: string) =>
      assets.find((a) => a.id === id)?.type === 'image'
        ? assets.find((a) => a.id === id)?.src
        : undefined,
    [assets]
  )

  if (!mounted) {
    return (
      <div className='flex h-screen items-center justify-center bg-zinc-100 text-zinc-500'>
        加载中…
      </div>
    )
  }

  return (
    <div className='flex h-screen flex-col bg-zinc-100'>
      <header className='flex shrink-0 items-center gap-4 border-b border-zinc-200 bg-white px-3 py-2'>
        <Link
          href='/'
          className='flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100'
        >
          <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M10 19l-7-7m0 0l7-7m-7 7h18'
            />
          </svg>
          项目
        </Link>
        <h1 className='truncate text-sm font-medium text-zinc-900'>
          {projectName || '未命名项目'}
        </h1>
      </header>

      <div className='relative flex flex-1 overflow-hidden'>
        <LeftToolbar
          tool={tool}
          onToolChange={setTool}
          onPlusClick={() => setPlusMenuOpen((o) => !o)}
          onImageGenClick={() => {
            const id = handleAddAsset({
              type: 'image',
              x: 120,
              y: 120,
              width: 256,
              height: 256,
            })
            setConfiguringAssetId(id)
            setOpenPanel('image')
            setPlusMenuOpen(false)
          }}
          onVideoGenClick={() => {
            const id = handleAddAsset({
              type: 'video',
              x: 120,
              y: 120,
              width: 320,
              height: 180,
            })
            setConfiguringAssetId(id)
            setOpenPanel('video')
            setPlusMenuOpen(false)
          }}
          onAddFrame={handleAddFrame}
          plusMenuOpen={plusMenuOpen}
        />

        <input
          id='upload-image-input'
          ref={uploadImageRef}
          type='file'
          accept='image/*'
          className='hidden'
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleUploadImage(f)
            e.target.value = ''
          }}
        />
        <input
          id='upload-video-input'
          ref={uploadVideoRef}
          type='file'
          accept='video/*'
          className='hidden'
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleUploadVideo(f)
            e.target.value = ''
          }}
        />

        <div ref={canvasWrapperRef} className='relative flex-1'>
          <AssetTopBar
            selectedCount={selectedIds.length}
            onExport={
              selectedIds.length === 1 ? () => handleExportAsset(selectedIds[0]) : undefined
            }
            onClose={() => setSelectedIds([])}
          />
          <Canvas
            projectId={projectId}
            assets={assets}
            viewport={viewport}
            tool={tool}
            selectedIds={selectedIds}
            configuringAssetId={configuringAssetId}
            onAssetsChange={setAssets}
            onViewportChange={setViewport}
            onSelectionChange={setSelectedIds}
            onContextMenu={setContextMenu}
            onAddFrame={handleAddFrame}
            onUploadImage={handleUploadImage}
            onUploadVideo={handleUploadVideo}
          />
        </div>

        <RightChat messages={messages} onSendMessage={handleSendMessage} />

        {openPanel === 'image' && (
          <ImageGeneratorPanel
            onClose={handleCloseImagePanel}
            onGenerate={handleImageGenerate}
            anchorRect={panelAnchorRect ?? undefined}
            onAspectRatioChange={handleImageAspectRatioChange}
            referenceOptions={referenceOptions}
            onSelectReference={getReferenceDataUrl}
          />
        )}
        {openPanel === 'video' && (
          <VideoGeneratorPanel
            onClose={handleCloseVideoPanel}
            onGenerate={handleVideoGenerate}
            anchorRect={panelAnchorRect ?? undefined}
            onAspectRatioChange={handleVideoAspectRatioChange}
          />
        )}

        <ContextMenu
          state={contextMenu}
          onClose={() => setContextMenu(null)}
          onDelete={handleDeleteAsset}
          onExport={handleExportAsset}
          onAddToChat={handleAddToChat}
        />
      </div>
    </div>
  )
}
