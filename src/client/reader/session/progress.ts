// Remembers the reading position and time, on this device and on the server.
import type { RefObject } from 'react'
import type { Loaded } from '../book/loadBook.ts'
import { putLocal } from '../storage/books.ts'
import { fetchProgress, saveProgress } from '../storage/sync.ts'
import { currentPosition, type Position } from './pageScroll.ts'

export function trackProgress(
  root: HTMLElement,
  loaded: Loaded,
  position: RefObject<Position>,
  signal: AbortSignal,
) {
  const book = { ...loaded.book }
  let baseSeconds = book.secondsRead
  let sessionSeconds = 0
  let remoteUnknown = loaded.remoteUnknown
  let saved = ''
  let timer = 0

  const totalSeconds = () => Math.round(baseSeconds + sessionSeconds)

  async function save(leaving = false) {
    clearTimeout(timer)
    const { page, ratio } = position.current
    const state = `${page}:${ratio.toFixed(3)}:${totalSeconds()}`
    if (state === saved) return
    const changes = { lastPage: page, scrollRatio: ratio, secondsRead: totalSeconds(), updatedAt: Date.now() }
    Object.assign(book, changes)
    void putLocal({ ...book })
    try {
      if (remoteUnknown) {
        // Don't overwrite server totals we never managed to read.
        if (leaving) return
        const server = await fetchProgress(book.docId)
        baseSeconds = Math.max(baseSeconds, server?.secondsRead ?? 0)
        remoteUnknown = false
        book.secondsRead = totalSeconds()
      }
      const { docId, title, pageCount, lastPage, scrollRatio, secondsRead } = book
      const input = { fileFingerprint: docId, title, pageCount, lastPage, scrollRatio, secondsRead }
      await saveProgress(docId, input, leaving)
      saved = state
    } catch {
      // Reading continues; the local copy is kept and the next save retries.
    }
  }

  function onScroll() {
    position.current = currentPosition(root)
    clearTimeout(timer)
    timer = window.setTimeout(save, 2000)
  }
  root.addEventListener('scroll', onScroll, { passive: true, signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.visibilityState === 'hidden') void save(true)
    },
    { signal },
  )
  window.addEventListener('pagehide', () => void save(true), { signal })
  const autosave = window.setInterval(() => void save(), 15_000)
  signal.addEventListener('abort', () => clearInterval(autosave))

  return {
    save,
    addReadingTime: (seconds: number) => {
      sessionSeconds += seconds
    },
  }
}

export type Progress = ReturnType<typeof trackProgress>
