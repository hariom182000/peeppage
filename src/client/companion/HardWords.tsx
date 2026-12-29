// Dotted underlines on the page's hard words; a tap shows the meaning right there.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Word } from '../../shared/types.ts'
import { findRange } from './textRanges.ts'
import { pageKey } from './words.ts'
import './glass.css'

type Bubble = Word & { x: number; y: number }

export function HardWords({ docId, words }: { docId: string | undefined; words: Record<string, Word[]> }) {
  const [bubble, setBubble] = useState<Bubble | null>(null)

  useEffect(() => {
    const book = document.querySelector('.reader-scroll')
    if (!book || !docId || !('highlights' in CSS)) return
    let marks: { word: Word; range: Range }[] = []
    const draw = () => {
      // Every page with a text layer, so words are already underlined as a page scrolls in.
      marks = [...book.querySelectorAll<HTMLElement>('.reader-page')].flatMap((page) =>
        (words[pageKey(docId, Number(page.dataset.page))] ?? []).flatMap((word) => {
          const range = findRange(page, word.term)
          return range ? [{ word, range }] : []
        }),
      )
      CSS.highlights.set('hard-words', new Highlight(...marks.map((m) => m.range)))
    }
    draw()
    // Text layers are drawn late, and redrawn on zoom.
    const redrawn = new MutationObserver(draw)
    redrawn.observe(book, { childList: true, subtree: true })
    const close = () => setBubble(null)
    const onClick = (e: MouseEvent) => {
      if (!getSelection()?.isCollapsed || (e.target as Element).closest('.note-card, .mark-tag')) return close()
      for (const { word, range } of marks) {
        const hit = [...range.getClientRects()].find((r) =>
          e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom + 6)
        if (hit) return setBubble({ ...word, x: hit.left + hit.width / 2, y: hit.bottom + 8 })
      }
      close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('click', onClick)
    addEventListener('keydown', onKey)
    addEventListener('scroll', close, { capture: true, passive: true })
    return () => {
      redrawn.disconnect()
      CSS.highlights.delete('hard-words')
      removeEventListener('click', onClick)
      removeEventListener('keydown', onKey)
      removeEventListener('scroll', close, { capture: true })
      close()
    }
  }, [docId, words])

  if (!bubble) return null
  return createPortal(
    <div className="word-bubble" role="status" style={{ left: bubble.x, top: bubble.y }}>
      <strong>{bubble.term}</strong>
      {bubble.meaning}
    </div>,
    document.body,
  )
}
