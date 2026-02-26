import type { CanvasAsset, Viewport } from './types'

const PREFIX = 'lovart-canvas-'

export function getCanvasAssets(projectId: string): CanvasAsset[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(PREFIX + projectId)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveCanvasAssets(projectId: string, assets: CanvasAsset[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(PREFIX + projectId, JSON.stringify(assets))
}

export function getViewport(projectId: string): Viewport | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(PREFIX + projectId + '-viewport')
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveViewport(projectId: string, viewport: Viewport) {
  if (typeof window === 'undefined') return
  localStorage.setItem(PREFIX + projectId + '-viewport', JSON.stringify(viewport))
}
