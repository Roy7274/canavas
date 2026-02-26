import type { ChatMessage } from './types'

const PREFIX = 'lovart-chat-'

export function getChatMessages(projectId: string): ChatMessage[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(PREFIX + projectId)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveChatMessages(projectId: string, messages: ChatMessage[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(PREFIX + projectId, JSON.stringify(messages))
}

export function addChatMessage(projectId: string, message: Omit<ChatMessage, 'id' | 'createdAt'>) {
  const msg: ChatMessage = {
    ...message,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  }
  const list = getChatMessages(projectId)
  list.push(msg)
  saveChatMessages(projectId, list)
  return msg
}
