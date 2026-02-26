'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getProjects, createProject } from '@/lib/projects'
import type { Project as ProjectType } from '@/lib/types'

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectType[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setProjects(getProjects())
    setMounted(true)
  }, [])

  const handleNewProject = () => {
    const project = createProject('未命名项目')
    setProjects(getProjects())
    window.location.href = `/project/${project.id}`
  }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) {
      return '今天 ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    return d.toLocaleDateString('zh-CN')
  }

  if (!mounted) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-zinc-100 text-zinc-500'>
        加载中…
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-zinc-100'>
      <header className='border-b border-zinc-200 bg-white px-6 py-4'>
        <div className='mx-auto flex max-w-6xl items-center justify-between'>
          <h1 className='text-xl font-semibold text-zinc-900'>ChatCanvas 原型</h1>
          <button
            onClick={handleNewProject}
            className='rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800'
          >
            新建项目
          </button>
        </div>
      </header>
      <main className='mx-auto max-w-6xl px-6 py-8'>
        <p className='mb-6 text-sm text-zinc-500'>点击项目进入画布工作台 · 与 Lovart.ai 交互一致</p>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'>
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/project/${p.id}`}
              className='group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow'
            >
              <div className='aspect-video w-full bg-zinc-200'>
                {p.thumbnail ? (
                  <img src={p.thumbnail} alt='' className='h-full w-full object-cover' />
                ) : (
                  <div className='flex h-full w-full items-center justify-center text-zinc-400'>
                    <svg
                      className='h-12 w-12'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={1.5}
                        d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14'
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div className='border-t border-zinc-100 p-3'>
                <h2 className='truncate font-medium text-zinc-900 group-hover:text-zinc-700'>
                  {p.name}
                </h2>
                <p className='mt-0.5 text-xs text-zinc-500'>{formatDate(p.updatedAt)}</p>
              </div>
            </Link>
          ))}
        </div>
        {projects.length === 0 && (
          <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-white py-16 text-center'>
            <p className='text-zinc-500'>还没有项目</p>
            <button
              onClick={handleNewProject}
              className='mt-4 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800'
            >
              新建项目
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
