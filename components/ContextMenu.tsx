'use client'

import type { CanvasAsset } from '@/lib/types'

export interface ContextMenuState {
  x: number
  y: number
  assetId: string
  asset: CanvasAsset
}

interface ContextMenuProps {
  state: ContextMenuState | null
  onClose: () => void
  onDelete: (id: string) => void
  onExport: (id: string) => void
  onAddToChat: (id: string) => void
}

export function ContextMenu({ state, onClose, onDelete, onExport, onAddToChat }: ContextMenuProps) {
  if (!state) return null
  return (
    <>
      <div className='fixed inset-0 z-40' onClick={onClose} aria-hidden />
      <div
        className='fixed z-50 min-w-[180px] rounded-lg border border-zinc-200 bg-white py-1 shadow-xl'
        style={{ left: state.x, top: state.y }}
      >
        <button
          className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100'
          onClick={() => {
            onAddToChat(state.assetId)
            onClose()
          }}
        >
          添加到对话
        </button>
        {(state.asset.type === 'image' || state.asset.type === 'video') && (
          <button
            className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100'
            onClick={() => {
              onExport(state.assetId)
              onClose()
            }}
          >
            导出
          </button>
        )}
        <button
          className='flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50'
          onClick={() => {
            onDelete(state.assetId)
            onClose()
          }}
        >
          删除
        </button>
      </div>
    </>
  )
}
