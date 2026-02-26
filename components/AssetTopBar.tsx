'use client'

interface AssetTopBarProps {
  selectedCount: number
  onUpscale?: () => void
  onRemoveBg?: () => void
  onExport?: () => void
  onClose: () => void
}

export function AssetTopBar({
  selectedCount,
  onUpscale,
  onRemoveBg,
  onExport,
  onClose,
}: AssetTopBarProps) {
  if (selectedCount === 0) return null
  return (
    <div className='absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 shadow-lg'>
      <span className='mr-2 text-xs text-zinc-500'>{selectedCount} 已选</span>
      {onUpscale && (
        <button
          type='button'
          onClick={onUpscale}
          className='rounded px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100'
        >
          放大
        </button>
      )}
      {onRemoveBg && (
        <button
          type='button'
          onClick={onRemoveBg}
          className='rounded px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100'
        >
          去背
        </button>
      )}
      {onExport && (
        <button
          type='button'
          onClick={onExport}
          className='rounded px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100'
        >
          导出
        </button>
      )}
      <button
        type='button'
        onClick={onClose}
        className='rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600'
        title='取消选择'
      >
        <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M6 18L18 6M6 6l12 12'
          />
        </svg>
      </button>
    </div>
  )
}
