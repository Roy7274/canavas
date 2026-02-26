export type CanvasAssetType = 'image' | 'video' | 'frame'

export interface CanvasAsset {
  id: string
  type: CanvasAssetType
  x: number
  y: number
  width: number
  height: number
  src?: string // data URL or blob URL for image/video
  label?: string // for frame
}

export interface Viewport {
  x: number
  y: number
  scale: number
}

export type Tool = 'select' | 'hand' | 'mark'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  assetIds?: string[] // references to canvas assets
  createdAt: number
}

export interface Project {
  id: string
  name: string
  updatedAt: number
  thumbnail?: string
}

// Image generator options (Lovart-aligned)
export const IMAGE_MODELS = [
  'Nano Banana',
  'Nano Banana Pro',
  'Flux 2 Max',
  'Flux 2 Pro',
  'GPT Image',
  'GPT Image 1.5',
  'Seedream 4',
  'Seedream 4.5',
] as const

export const RESOLUTIONS = ['1K', '2K', '4K'] as const

export const ASPECT_RATIOS: { label: string; value: string; w: number; h: number }[] = [
  { label: '1:1', value: '1:1', w: 1024, h: 1024 },
  { label: '4:5', value: '4:5', w: 1024, h: 1280 },
  { label: '5:4', value: '5:4', w: 1280, h: 1024 },
  { label: '2:3', value: '2:3', w: 896, h: 1344 },
  { label: '3:4', value: '3:4', w: 928, h: 1232 },
  { label: '9:16', value: '9:16', w: 816, h: 1456 },
  { label: '3:2', value: '3:2', w: 1344, h: 896 },
  { label: '4:3', value: '4:3', w: 1232, h: 928 },
  { label: '16:9', value: '16:9', w: 1456, h: 816 },
  { label: '21:9', value: '21:9', w: 1568, h: 672 },
]
