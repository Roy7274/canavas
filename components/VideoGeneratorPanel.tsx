'use client'

import { useState } from 'react'
import type { AnchorRect } from './ImageGeneratorPanel'

const GAP = 8

interface VideoGeneratorPanelProps {
  onClose: () => void
  onGenerate: (options: {
    duration: string
    resolution: string
    aspectRatio: string
    prompt: string
  }) => void
  anchorRect?: AnchorRect | null
  onAspectRatioChange?: (w: number, h: number) => void
}

const VIDEO_MODELS = ['Kling 2.6', 'Kling 2.5', 'Runway', 'Luma'] as const

const VIDEO_ASPECT_RATIOS: { value: string; w: number; h: number }[] = [
  { value: '16:9', w: 320, h: 180 },
  { value: '9:16', w: 180, h: 320 },
  { value: '1:1', w: 280, h: 280 },
]

const DURATIONS = ['5', '10'] as const

export function VideoGeneratorPanel({
  onClose,
  onGenerate,
  anchorRect,
  onAspectRatioChange,
}: VideoGeneratorPanelProps) {
  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState<string>('Kling 2.6')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [duration, setDuration] = useState('5')
  const [mode, setMode] = useState<'首尾帧' | '动作控制'>('首尾帧')

  const style: React.CSSProperties = anchorRect
    ? {
        position: 'fixed',
        left: anchorRect.left,
        top: anchorRect.top + anchorRect.height + GAP,
        width: 'min(32rem, 100vw - 2rem)',
        zIndex: 30,
      }
    : {
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(32rem, 100%)',
        zIndex: 30,
      }

  return (
    <div
      className='overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl'
      style={style}
    >
      {/* 顶部关闭 */}
      <div className='absolute right-2 top-2 z-10'>
        <button
          type='button'
          onClick={onClose}
          className='rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600'
          aria-label='关闭'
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

      {/* 主内容区：大提示 + 左下参考占位块 */}
      <div className='relative p-4 pb-0'>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='今天我们要创作什么'
          className='min-h-[120px] w-full resize-none rounded-xl border-0 bg-zinc-50/80 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-200'
          rows={4}
        />
        {/* 左下角两个带 + 的参考占位块，轻微重叠 */}
        <div className='relative -mt-2 flex gap-0 pl-1'>
          <button
            type='button'
            className='flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white shadow-sm transition hover:border-zinc-400 hover:bg-zinc-50'
            style={{ transform: 'rotate(-3deg)' }}
            title='添加参考图/视频'
          >
            <span className='text-2xl font-light text-zinc-400'>+</span>
          </button>
          <button
            type='button'
            className='flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white shadow-sm transition hover:border-zinc-400 hover:bg-zinc-50'
            style={{ transform: 'rotate(2deg)', marginLeft: '-12px' }}
            title='添加参考图/视频'
          >
            <span className='text-2xl font-light text-zinc-400'>+</span>
          </button>
        </div>
      </div>

      {/* 底部灰色控制栏 */}
      <div className='flex flex-wrap items-center gap-2 border-t border-zinc-100 bg-zinc-100/80 px-4 py-3'>
        <button
          type='button'
          onClick={() => setMode('首尾帧')}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            mode === '首尾帧'
              ? 'bg-zinc-300 text-zinc-800'
              : 'bg-zinc-200/80 text-zinc-600 hover:bg-zinc-200'
          }`}
        >
          首尾帧
        </button>
        <button
          type='button'
          onClick={() => setMode('动作控制')}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            mode === '动作控制'
              ? 'bg-zinc-300 text-zinc-800'
              : 'bg-zinc-200/80 text-zinc-600 hover:bg-zinc-200'
          }`}
        >
          动作控制
        </button>

        <div className='ml-2 h-4 w-px bg-zinc-300' />

        {/* 模型选择 */}
        <div className='flex items-center gap-1.5 rounded-lg bg-zinc-200/80 px-2.5 py-1.5'>
          <span className='flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-[10px] text-white'>
            K
          </span>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className='border-0 bg-transparent py-0.5 pr-5 text-sm font-medium text-zinc-800 focus:outline-none'
          >
            {VIDEO_MODELS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <svg
            className='h-4 w-4 text-zinc-500'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
          </svg>
        </div>

        {/* 比例 · 时长 */}
        <div className='flex items-center gap-1 rounded-lg bg-zinc-200/80 px-2.5 py-1.5'>
          <select
            value={aspectRatio}
            onChange={(e) => {
              const v = e.target.value
              setAspectRatio(v)
              const ar = VIDEO_ASPECT_RATIOS.find((a) => a.value === v)
              if (ar) onAspectRatioChange?.(ar.w, ar.h)
            }}
            className='border-0 bg-transparent py-0.5 pr-4 text-sm font-medium text-zinc-800 focus:outline-none'
          >
            {VIDEO_ASPECT_RATIOS.map((ar) => (
              <option key={ar.value} value={ar.value}>
                {ar.value}
              </option>
            ))}
          </select>
          <span className='text-zinc-500'>·</span>
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className='border-0 bg-transparent py-0.5 pr-4 text-sm font-medium text-zinc-800 focus:outline-none'
          >
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d}s
              </option>
            ))}
          </select>
          <svg
            className='h-4 w-4 text-zinc-500'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
          </svg>
        </div>

        {/* 能量/消耗 */}
        <div className='ml-auto flex items-center gap-1.5 rounded-lg bg-zinc-200/80 px-2.5 py-1.5'>
          <svg className='h-4 w-4 text-amber-500' fill='currentColor' viewBox='0 0 24 24'>
            <path d='M13 2L3 14h9l-1 8 10-12h-9l1-8z' />
          </svg>
          <span className='text-sm font-medium text-zinc-700'>25</span>
        </div>

        {/* 生成按钮 */}
        <button
          type='button'
          onClick={() => {
            onGenerate({ duration, resolution: '1080p', aspectRatio, prompt })
            onClose()
          }}
          className='rounded-lg bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-zinc-800'
        >
          生成
        </button>
      </div>
    </div>
  )
}
