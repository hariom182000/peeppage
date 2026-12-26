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

  return { blockAt, readingLine }
}

export type Locator = ReturnType<typeof createLocator>
