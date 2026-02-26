'use client'

import { useRef, useState, useCallback } from 'react'
import type { CanvasAsset, Viewport, Tool } from '@/lib/types'
import type { ContextMenuState } from './ContextMenu'

interface CanvasProps {
  projectId: string
  assets: CanvasAsset[]
  viewport: Viewport
  tool: Tool
  selectedIds: string[]
  /** 正在配置的占位块 id（图片/视频生成时显示在画布上的块） */
  configuringAssetId?: string | null
  onAssetsChange: (assets: CanvasAsset[]) => void
  onViewportChange: (v: Viewport) => void
  onSelectionChange: (ids: string[]) => void
  onContextMenu: (state: ContextMenuState) => void
  onAddFrame: () => void
  onUploadImage: (file: File) => void
  onUploadVideo: (file: File) => void
}

const MIN_SCALE = 0.1
const MAX_SCALE = 3

export function Canvas({
  projectId,
  assets,
  viewport,
  tool,
  selectedIds,
  onAssetsChange,
  onViewportChange,
  onSelectionChange,
  onContextMenu,
  onAddFrame,
  onUploadImage,
  onUploadVideo,
  configuringAssetId,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPanning, setIsPanning] = useState(false)
  const [dragStart, setDragStart] = useState<{
    x: number
    y: number
    vx: number
    vy: number
  } | null>(null)
  const [draggingAssetId, setDraggingAssetId] = useState<string | null>(null)
  const [dragAssetStart, setDragAssetStart] = useState<{
    ax: number
    ay: number
    mx: number
    my: number
  } | null>(null)

  const screenToCanvas = useCallback(
    (sx: number, sy: number) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return { x: 0, y: 0 }
      const cx = (sx - rect.left - rect.width / 2 - viewport.x) / viewport.scale
      const cy = (sy - rect.top - rect.height / 2 - viewport.y) / viewport.scale
      return { x: cx, y: cy }
    },
    [viewport]
  )

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, viewport.scale + delta))
      const mouseX = e.clientX - rect.left - rect.width / 2
      const mouseY = e.clientY - rect.top - rect.height / 2
      const factor = newScale / viewport.scale
      onViewportChange({
        x: viewport.x - mouseX * (factor - 1),
        y: viewport.y - mouseY * (factor - 1),
        scale: newScale,
      })
    },
    [viewport, onViewportChange]
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      const { x: cx, y: cy } = screenToCanvas(e.clientX, e.clientY)

      // Check if clicked on an asset (reverse order so top-most first)
      const hit = [...assets].reverse().find((a) => {
        return cx >= a.x && cx <= a.x + a.width && cy >= a.y && cy <= a.y + a.height
      })

      if (hit) {
        if (e.button === 0) {
          if (!selectedIds.includes(hit.id)) {
            onSelectionChange([hit.id])
          }
          // 任意工具下点击资产都可拖动（图片、视频、占位块）
          setDraggingAssetId(hit.id)
          setDragAssetStart({
            ax: hit.x,
            ay: hit.y,
            mx: e.clientX,
            my: e.clientY,
          })
        } else if (e.button === 2) {
          e.preventDefault()
          onContextMenu({
            x: e.clientX,
            y: e.clientY,
            assetId: hit.id,
            asset: hit,
          })
        }
      } else {
        if (e.button === 0) {
          if (tool === 'select') {
            onSelectionChange([])
          }
          if (tool === 'hand') {
            setIsPanning(true)
            setDragStart({ x: e.clientX, y: e.clientY, vx: viewport.x, vy: viewport.y })
          }
        }
      }
    },
    [
      assets,
      selectedIds,
      tool,
      viewport,
      screenToCanvas,
      onSelectionChange,
      onContextMenu,
      onViewportChange,
    ]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (dragStart && isPanning) {
        onViewportChange({
          ...viewport,
          x: dragStart.vx + e.clientX - dragStart.x,
          y: dragStart.vy + e.clientY - dragStart.y,
        })
      }
      if (draggingAssetId && dragAssetStart) {
        const dx = (e.clientX - dragAssetStart.mx) / viewport.scale
        const dy = (e.clientY - dragAssetStart.my) / viewport.scale
        onAssetsChange(
          assets.map((a) =>
            a.id === draggingAssetId
              ? { ...a, x: dragAssetStart.ax + dx, y: dragAssetStart.ay + dy }
              : a
          )
        )
      }
    },
    [
      dragStart,
      isPanning,
      draggingAssetId,
      dragAssetStart,
      viewport,
      assets,
      onViewportChange,
      onAssetsChange,
    ]
  )

  const handlePointerUp = useCallback(() => {
    setIsPanning(false)
    setDragStart(null)
    setDraggingAssetId(null)
    setDragAssetStart(null)
  }, [])

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      const { x: cx, y: cy } = screenToCanvas(e.clientX, e.clientY)
      const hit = [...assets]
        .reverse()
        .find((a) => cx >= a.x && cx <= a.x + a.width && cy >= a.y && cy <= a.y + a.height)
      if (hit) {
        onContextMenu({ x: e.clientX, y: e.clientY, assetId: hit.id, asset: hit })
      }
    },
    [assets, screenToCanvas, onContextMenu]
  )

  // Drag and drop files onto canvas
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const files = e.dataTransfer.files
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      const { x: cx, y: cy } = screenToCanvas(e.clientX, e.clientY)
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (file.type.startsWith('image/')) {
          onUploadImage(file)
        } else if (file.type.startsWith('video/')) {
          onUploadVideo(file)
        }
      }
    },
    [screenToCanvas, onUploadImage, onUploadVideo]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }, [])

  return (
    <div
      ref={containerRef}
      className='relative h-full w-full overflow-hidden bg-zinc-100'
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onContextMenu={handleContextMenu}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      style={{
        cursor: draggingAssetId
          ? 'grabbing'
          : tool === 'hand'
            ? 'grab'
            : isPanning
              ? 'grabbing'
              : 'default',
      }}
    >
      <div
        className='absolute left-1/2 top-1/2 origin-center'
        style={{
          transform: `translate(calc(-50% + ${viewport.x}px), calc(-50% + ${viewport.y}px)) scale(${viewport.scale})`,
        }}
      >
        {/* Canvas content area - large so we can pan around */}
        <div className='relative' style={{ width: 4000, height: 4000, left: -2000, top: -2000 }}>
          {assets.map((asset) => {
            const isConfiguring = configuringAssetId === asset.id
            return (
              <div
                key={asset.id}
                className='absolute'
                style={{
                  left: asset.x,
                  top: asset.y,
                  width: asset.width,
                  height: asset.height,
                  border: isConfiguring
                    ? '2px dashed #3b82f6'
                    : selectedIds.includes(asset.id)
                      ? '2px solid #3b82f6'
                      : '1px solid transparent',
                  boxSizing: 'border-box',
                }}
              >
                {asset.type === 'image' &&
                  (asset.src ? (
                    <img
                      src={asset.src}
                      alt=''
                      className='h-full w-full object-cover'
                      draggable={false}
                    />
                  ) : (
                    <div className='flex h-full w-full flex-col items-center justify-center gap-1 bg-zinc-200/80 text-zinc-500'>
                      <span className='text-xs font-medium'>图片生成</span>
                      <span className='text-[10px]'>配置下方选项</span>
                    </div>
                  ))}
                {asset.type === 'video' &&
                  (asset.src ? (
                    <video
                      src={asset.src}
                      className='h-full w-full object-cover'
                      controls
                      muted
                      loop
                    />
                  ) : (
                    /* 与截图一致：白底卡片 + 提示区 + 左下两个 + 占位 + 底部控制栏 */
                    <div className='flex h-full w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm'>
                      <div className='relative flex-1 min-h-0 flex flex-col p-1.5'>
                        <div className='flex-1 min-h-[2.5rem] rounded-lg bg-zinc-50/90 px-2 py-1.5 flex items-start'>
                          <span className='text-[10px] text-zinc-400'>今天我们要创作什么</span>
                        </div>
                        <div className='flex gap-0 pl-0.5 -mt-1'>
                          <div
                            className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-dashed border-zinc-300 bg-white'
                            style={{ transform: 'rotate(-3deg)' }}
                          >
                            <span className='text-sm text-zinc-400'>+</span>
                          </div>
                          <div
                            className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-dashed border-zinc-300 bg-white'
                            style={{ transform: 'rotate(2deg)', marginLeft: '-6px' }}
                          >
                            <span className='text-sm text-zinc-400'>+</span>
                          </div>
                        </div>
                      </div>
                      <div className='flex items-center gap-1 border-t border-zinc-100 bg-zinc-100/90 px-1.5 py-1 shrink-0'>
                        <span className='rounded px-1.5 py-0.5 text-[9px] font-medium text-zinc-600 bg-zinc-200/80'>
                          首尾帧
                        </span>
                        <span className='rounded px-1.5 py-0.5 text-[9px] font-medium text-zinc-500 bg-zinc-200/60'>
                          动作控制
                        </span>
                        <span className='flex items-center gap-0.5 rounded px-1 py-0.5 text-[9px] font-medium text-zinc-700 bg-zinc-200/80'>
                          <span className='flex h-3 w-3 items-center justify-center rounded-full bg-zinc-600 text-[6px] text-white'>
                            K
                          </span>
                          Kling 2.6
                        </span>
                        <span className='text-[9px] font-medium text-zinc-600'>16:9 · 5s</span>
                        <span className='ml-auto flex items-center gap-0.5 rounded px-1 py-0.5 text-[9px] font-medium text-zinc-600 bg-zinc-200/80'>
                          <svg
                            className='h-2.5 w-2.5 text-amber-500'
                            fill='currentColor'
                            viewBox='0 0 24 24'
                          >
                            <path d='M13 2L3 14h9l-1 8 10-12h-9l1-8z' />
                          </svg>
                          25
                        </span>
                      </div>
                    </div>
                  ))}
                {asset.type === 'frame' && (
                  <div className='h-full w-full border-2 border-dashed border-zinc-400 bg-zinc-50/80'>
                    <span className='absolute bottom-1 left-1 text-xs text-zinc-500'>Frame</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
