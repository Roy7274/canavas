'use client'

import { useState } from 'react'
import { IMAGE_MODELS, RESOLUTIONS, ASPECT_RATIOS } from '@/lib/types'

export interface AnchorRect {
  left: number
  top: number
  width: number
  height: number
}

interface ImageGeneratorPanelProps {
  onClose: () => void
  onGenerate: (options: {
    model: string
    resolution: string
    aspectRatio: { w: number; h: number }
    prompt: string
    referenceDataUrl?: string
  }) => void
  /** 占位块在屏幕上的位置，面板将显示在该块下方 */
  anchorRect?: AnchorRect | null
  /** 宽高比变化时回调，用于同步占位块尺寸 */
  onAspectRatioChange?: (w: number, h: number) => void
  referenceOptions?: { id: string; thumb: string }[]
  onSelectReference?: (id: string) => string | undefined
}

const GAP = 8

export function ImageGeneratorPanel({
  onClose,
  onGenerate,
  anchorRect,
  onAspectRatioChange,
  referenceOptions = [],
  onSelectReference,
}: ImageGeneratorPanelProps) {
  const [model, setModel] = useState<string>(IMAGE_MODELS[1])
  const [resolution, setResolution] = useState('1K')
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0])
  const [prompt, setPrompt] = useState('')
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | undefined>()

  const handleFileRef = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => setReferenceDataUrl(reader.result as string)
      reader.readAsDataURL(file)
    }
    e.target.value = ''
  }

  const style: React.CSSProperties = anchorRect
    ? {
        position: 'fixed',
        left: anchorRect.left,
        top: anchorRect.top + anchorRect.height + GAP,
        width: 'min(28rem, 100vw - 2rem)',
        zIndex: 30,
      }
    : {
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(28rem, 100%)',
        zIndex: 30,
      }

  return (
    <div className='rounded-xl border border-zinc-200 bg-white p-4 shadow-2xl' style={style}>
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-sm font-semibold text-zinc-900'>图片生成</h3>
        <button
          type='button'
          onClick={onClose}
          className='rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600'
        >
          <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M6 18L18 6M6 6l12 12'
            />
          </svg>
        </button>
      </div>
      <div className='space-y-3'>
        <div>
          <label className='mb-1 block text-xs font-medium text-zinc-500'>模型</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className='w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-zinc-400 focus:outline-none'
          >
            {IMAGE_MODELS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='mb-1 block text-xs font-medium text-zinc-500'>分辨率</label>
          <select
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            className='w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-zinc-400 focus:outline-none'
          >
            {RESOLUTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='mb-1 block text-xs font-medium text-zinc-500'>宽高比</label>
          <select
            value={aspectRatio.value}
            onChange={(e) => {
              const ar = ASPECT_RATIOS.find((a) => a.value === e.target.value)
              if (ar) {
                setAspectRatio(ar)
                onAspectRatioChange?.(ar.w, ar.h)
              }
            }}
            className='w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-zinc-400 focus:outline-none'
          >
            {ASPECT_RATIOS.map((ar) => (
              <option key={ar.value} value={ar.value}>
                {ar.label} ({ar.w}×{ar.h})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='mb-1 block text-xs font-medium text-zinc-500'>参考图（可选）</label>
          <div className='flex gap-2'>
            {referenceOptions.length > 0 && onSelectReference && (
              <select
                className='flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-zinc-400 focus:outline-none'
                onChange={(e) => {
                  const id = e.target.value
                  if (id) setReferenceDataUrl(onSelectReference(id))
                }}
              >
                <option value=''>从画布选择</option>
                {referenceOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    画布图片
                  </option>
                ))}
              </select>
            )}
            <label className='cursor-pointer rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm hover:bg-zinc-100'>
              本地上传
              <input type='file' accept='image/*' className='hidden' onChange={handleFileRef} />
            </label>
          </div>
        </div>
        <div>
          <label className='mb-1 block text-xs font-medium text-zinc-500'>提示词</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='描述要生成的画面…'
            className='w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none'
            rows={3}
          />
        </div>
      </div>
      <div className='mt-4 flex gap-2'>
        <button
          type='button'
          onClick={onClose}
          className='flex-1 rounded-lg border border-zinc-200 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50'
        >
          取消
        </button>
        <button
          type='button'
          onClick={() => {
            onGenerate({
              model,
              resolution,
              aspectRatio: { w: aspectRatio.w, h: aspectRatio.h },
              prompt,
              referenceDataUrl,
            })
            onClose()
          }}
          className='flex-1 rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white hover:bg-zinc-800'
        >
          生成
        </button>
      </div>
    </div>
  )
}
