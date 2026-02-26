'use client'

import { useState, useRef } from 'react'
import type { ChatMessage } from '@/lib/types'

interface RightChatProps {
  messages: ChatMessage[]
  onSendMessage: (content: string) => void
  placeholder?: string
}

export function RightChat({
  messages,
  onSendMessage,
  placeholder = '描述你的需求，或输入提示词生成图片/视频…',
}: RightChatProps) {
  const [input, setInput] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    onSendMessage(text)
    setInput('')
  }

  return (
    <div className='flex h-full w-80 flex-col border-l border-zinc-200 bg-white'>
      <div className='border-b border-zinc-200 px-3 py-2'>
        <h2 className='text-sm font-medium text-zinc-700'>对话</h2>
        <p className='text-xs text-zinc-500'>与 AI 协作，生成或编辑画布内容</p>
      </div>
      <div ref={listRef} className='flex-1 overflow-y-auto p-3'>
        {messages.length === 0 && (
          <p className='text-center text-sm text-zinc-400'>
            发送消息开始对话，或从画布将资产「添加到对话」后继续编辑。
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`mb-3 rounded-lg px-3 py-2 text-sm ${
              m.role === 'user' ? 'ml-4 bg-zinc-900 text-white' : 'mr-4 bg-zinc-100 text-zinc-800'
            }`}
          >
            {m.content}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className='border-t border-zinc-200 p-3'>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit(e as unknown as React.FormEvent)
            }
          }}
          placeholder={placeholder}
          className='w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none'
          rows={3}
        />
        <button
          type='submit'
          className='mt-2 w-full rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white hover:bg-zinc-800'
        >
          发送
        </button>
      </form>
    </div>
  )
}
