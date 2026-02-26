'use client'

import type { Tool } from '@/lib/types'

interface LeftToolbarProps {
  tool: Tool
  onToolChange: (t: Tool) => void
  onPlusClick: () => void
  onImageGenClick: () => void
  onVideoGenClick: () => void
  onAddFrame?: () => void
  plusMenuOpen: boolean
}

export function LeftToolbar({
  tool,
  onToolChange,
  onPlusClick,
  onImageGenClick,
  onVideoGenClick,
  onAddFrame,
  plusMenuOpen,
}: LeftToolbarProps) {
  return (
    <div className='flex w-14 flex-col items-center border-r border-zinc-200 bg-white py-3'>
      {/* Select (V) */}
      <button
        onClick={() => onToolChange('select')}
        title='选择 (V)'
        className={`mb-1 flex h-10 w-10 items-center justify-center rounded-lg transition ${
          tool === 'select' ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-100'
        }`}
      >
        <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 15l-6 6m0 0l-6-6m6 6V9'
          />
        </svg>
      </button>
      {/* Hand (H) */}
      <button
        onClick={() => onToolChange('hand')}
        title='手型 (H)'
        className={`mb-1 flex h-10 w-10 items-center justify-center rounded-lg transition ${
          tool === 'hand' ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-100'
        }`}
      >
        <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11'
          />
        </svg>
      </button>
      {/* Mark / Touch Edit (M) */}
      <button
        onClick={() => onToolChange('mark')}
        title='Mark / Touch Edit (M)'
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg transition ${
          tool === 'mark' ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-100'
        }`}
      >
        <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
          />
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
          />
        </svg>
      </button>

      <div className='my-1 h-px w-8 bg-zinc-200' />

      {/* + 展开菜单 */}
      <div className='relative mb-1'>
        <button
          onClick={onPlusClick}
          title='添加'
          className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
            plusMenuOpen ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 4v16m8-8H4' />
          </svg>
        </button>
        {plusMenuOpen && (
          <div className='absolute left-full top-0 z-50 ml-1 w-44 rounded-lg border border-zinc-200 bg-white py-1 shadow-lg'>
            <button
              className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100'
              onClick={() => {
                document.getElementById('upload-image-input')?.click()
              }}
            >
              <span>上传图片</span>
            </button>
            <button
              className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100'
              onClick={() => {
                document.getElementById('upload-video-input')?.click()
              }}
            >
              <span>上传视频</span>
            </button>
            <button
              className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100'
              onClick={() => onAddFrame?.()}
            >
              <span>Frame (F)</span>
            </button>
          </div>
        )}
      </div>

      <div className='my-1 h-px w-8 bg-zinc-200' />

      {/* 图片生成 */}
      <button
        onClick={onImageGenClick}
        title='图片生成'
        className='mb-1 flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100'
      >
        <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14'
          />
        </svg>
      </button>
      {/* 视频生成 */}
      <button
        onClick={onVideoGenClick}
        title='视频生成'
        className='flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100'
      >
        <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z'
          />
        </svg>
      </button>
    </div>
  )
}
