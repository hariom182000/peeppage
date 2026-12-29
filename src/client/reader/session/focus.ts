// What the reader pointed at: a clicked paragraph and highlighted text.
import { onDropSelection } from '../../roomSlots.ts'
import type { Locator } from './locator.ts'
import type { BlockRef } from './tracker.ts'

const SELECTION_CAP = 1_000
const CONTROLS = 'button, input, textarea, select, label, a, [role="button"]'

const selectedText = () => window.getSelection()?.toString().trim()

export function watchFocus(
  root: HTMLElement,
  locator: Locator,
  signal: AbortSignal,
  onSelect: (block: BlockRef) => void,
) {
  let pinned: (BlockRef & { scrollTop: number }) | null = null
  let selection: { text: string; page: number } | null = null
  let timer = 0

  const pin = (block: BlockRef) => (pinned = { ...block, scrollTop: root.scrollTop })

  function readSelection() {
    const picked = window.getSelection()
    const text = selectedText()
    if (!picked || !text || !root.contains(picked.anchorNode) || !root.contains(picked.focusNode)) return
    const rects = picked.getRangeAt(0).getClientRects()
    const last = rects[rects.length - 1]
    const block = last && locator.blockAt(last.left + last.width / 2, last.top + last.height / 2)
    if (!block) return
    pin(block)
    selection = { text: text.slice(0, SELECTION_CAP), page: block.page }
    onSelect(block)
  }

  root.addEventListener(
    'scroll',
    () => {
      if (pinned && Math.abs(root.scrollTop - pinned.scrollTop) > 40) pinned = null
    },
    { passive: true, signal },
  )
  root.addEventListener(
    'pointerdown',
    () => {
      selection = null
      pinned = null
    },
    { signal },
  )
  // A click says which paragraph is being read.
  root.addEventListener(
    'pointerup',
    (event) => {
      if (selectedText()) return // handled by selectionchange
      const block = locator.blockAt(event.clientX, event.clientY)
      if (block) pin(block)
    },
    { signal },
  )
  // Keep the highlight when a control elsewhere is used; drop it once the user clicks it away.
  document.addEventListener(
    'pointerup',
    (event) => {
      const target = event.target as Element
      if (root.contains(target) || target.closest(CONTROLS)) return
      window.setTimeout(() => {
        if (!selectedText()) selection = null
      })
    },
    { signal },
  )
  const stopDropping = onDropSelection(() => {
    selection = null
    window.getSelection()?.removeAllRanges()
  })
  signal.addEventListener('abort', stopDropping)
  document.addEventListener(
    'selectionchange',
    () => {
      clearTimeout(timer)
      timer = window.setTimeout(readSelection, 250)
    },
    { signal },
  )
  signal.addEventListener('abort', () => clearTimeout(timer))

  return {
    get pinned(): BlockRef | null {
      return pinned
    },
    get selection() {
      return selection
    },
  }
}

export type Focus = ReturnType<typeof watchFocus>
