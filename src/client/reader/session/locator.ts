// Finds the paragraph at a place on screen.
import { nearestBlock } from '../pdf/pageBlocks.ts'
import type { BlockIndex } from './blockIndex.ts'
import { pageAt } from './pageScroll.ts'
import type { BlockRef } from './tracker.ts'

export function createLocator(root: HTMLElement, blocks: BlockIndex) {
  /** Nearest paragraph to a viewport point, or null if its page isn't extracted yet. */
  function blockAt(clientX: number, clientY: number): BlockRef | null {
    const area = root.getBoundingClientRect()
    const el = pageAt(root, clientY - area.top + root.scrollTop)
    const page = Number(el.dataset.page)
    const list = blocks.get(page)
    if (!list) {
      void blocks.load(page).catch(() => {})
      return null
    }
    const rect = el.getBoundingClientRect()
    const index = nearestBlock(list, (clientX - rect.left) / rect.width, (clientY - rect.top) / rect.height)
    return index < 0 ? null : { page, index }
  }

  /** Scroll fallback: a line about a third down, sliding to the ends at the start and end of the book. */
  function readingLine(): BlockRef | null {
    const area = root.getBoundingClientRect()
    const height = root.clientHeight
    const remaining = root.scrollHeight - height - root.scrollTop
    let offset = Math.min(height * 0.35, root.scrollTop + 60)
    if (remaining < height * 0.6) offset = Math.max(offset, height * 0.95 - remaining)
    return blockAt(area.left + area.width / 2, area.top + offset)
  }

  /** Words on screen now, counting the visible share of each paragraph. */
  function screenWords(): number {
    const area = root.getBoundingClientRect()
    let words = 0
    for (const el of root.querySelectorAll<HTMLElement>('.reader-page')) {
      const rect = el.getBoundingClientRect()
      if (rect.bottom <= area.top || rect.top >= area.bottom) continue
      for (const block of blocks.get(Number(el.dataset.page)) ?? []) {
        const top = rect.top + block.top * rect.height
        const bottom = rect.top + block.bottom * rect.height
        const seen = Math.min(bottom, area.bottom) - Math.max(top, area.top)
        if (seen > 0) words += block.text.split(/\s+/).length * Math.min(1, seen / (bottom - top))
      }
    }
    return Math.round(words)
  }

  return { blockAt, readingLine, screenWords }
}

export type Locator = ReturnType<typeof createLocator>
