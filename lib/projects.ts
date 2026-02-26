import type { Project } from './types'
import { generateId } from './utils'

const STORAGE_KEY = 'lovart-prototype-projects'

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}

export function createProject(name: string): Project {
  const id = generateId()
  const project: Project = {
    id,
    name: name || '未命名项目',
    updatedAt: Date.now(),
  }
  const list = getProjects()
  list.unshift(project)
  saveProjects(list)
  return project
}

export function updateProject(
  id: string,
  updates: Partial<Pick<Project, 'name' | 'thumbnail'>> = {}
) {
  const list = getProjects()
  const idx = list.findIndex((p) => p.id === id)
  if (idx === -1) return
  list[idx] = { ...list[idx], ...updates, updatedAt: Date.now() }
  saveProjects(list)
}

export function deleteProject(id: string) {
  const list = getProjects().filter((p) => p.id !== id)
  saveProjects(list)
}
