import { useEffect, useState, type RefObject } from 'react'
import type { Status } from './attentionLoop.ts'
import { pageElement } from './pageScroll.ts'
import { startSession, type SessionOptions } from './startSession.ts'

type Options = Omit<SessionOptions, 'root' | 'onStatus'> & {
  scroller: RefObject<HTMLDivElement | null>
  ready: boolean // pages are laid out
}

const sameStatus = (a: Status, b: Status) =>
  a.page === b.page && a.noText === b.noText && a.source === b.source

export function useReadingSession({ scroller, ready, loaded, position, gaze, onSnapshot }: Options) {
  const initial: Status = { page: loaded.book.lastPage, noText: false, source: 'scroll' }
  const [status, setStatus] = useState(initial)

  useEffect(() => {
    if (!ready) return
    const onStatus = (next: Status) => setStatus((s) => (sameStatus(s, next) ? s : next))
    return startSession({ root: scroller.current!, loaded, position, gaze, onSnapshot, onStatus })
  }, [ready, scroller, loaded, position, gaze, onSnapshot])

  function goTo(page: number) {
    const el = pageElement(scroller.current!, page)
    if (!el) return
    scroller.current!.scrollTop = el.offsetTop
    setStatus((s) => ({ ...s, page }))
  }

  return { status, goTo }
}
