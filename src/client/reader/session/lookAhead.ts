// Rolls a window over the page in view and the pages after it, once the scroll settles on one.
import type { RefObject } from 'react'
import { announcePage, PAGES_AHEAD } from '../../roomSlots.ts'
import type { BlockIndex } from './blockIndex.ts'
import type { Position } from './pageScroll.ts'

const SETTLE_MS = 250 // pages flown past on the way somewhere else are not asked for

export function lookAhead(docId: string, root: HTMLElement, blocks: BlockIndex, position: RefObject<Position>, signal: AbortSignal) {
  let near = 0

  function look() {
    const current = position.current.page
    if (current === near) return
    near = current
    for (let page = current; page <= current + PAGES_AHEAD; page++) {
      blocks.load(page).then(
        (found) => {
          if (signal.aborted || !found.length) return
          announcePage({ docId, page, current: near, paragraphs: found.slice(0, 20).map((b) => b.text.slice(0, 600)) })
        },
        () => {}, // past the last page
      )
    }
  }

  let settling = 0
  const onScroll = () => {
    clearTimeout(settling)
    settling = window.setTimeout(look, SETTLE_MS)
  }
  signal.addEventListener('abort', () => clearTimeout(settling))
  root.addEventListener('scroll', onScroll, { passive: true, signal })
  look()
}
