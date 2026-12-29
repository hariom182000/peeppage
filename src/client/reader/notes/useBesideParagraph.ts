// Keeps a card left of its paragraph as the book scrolls. It may lie over the shelf, never over the words,
// and stays on screen so nothing half-written is lost from view.
import { useLayoutEffect, useRef, useState } from 'react'
import type { OpenNotes } from './NoteCard.tsx'

const GAP = 12
const HEADER = 72

export function useBesideParagraph({ page, box }: OpenNotes) {
  const card = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState({ left: 0, top: HEADER })

  useLayoutEffect(() => {
    const paper = document.querySelector(`.reader-page[data-page="${page}"]`)
    if (!paper) return
    const place = () => {
      const area = paper.getBoundingClientRect()
      const { offsetWidth: width, offsetHeight: height } = card.current!
      const left = Math.max(8, area.left + box.left * area.width - width - GAP)
      const top = Math.max(HEADER, Math.min(area.top + box.top * area.height, innerHeight - height - 8))
      setAt((was) => (was.left === left && was.top === top ? was : { left, top }))
    }
    place()
    // The card grows as notes are added; the page moves with scrolling, zoom and panels.
    const resized = new ResizeObserver(place)
    resized.observe(card.current!)
    resized.observe(paper)
    addEventListener('scroll', place, { capture: true, passive: true })
    addEventListener('resize', place)
    return () => {
      resized.disconnect()
      removeEventListener('scroll', place, { capture: true })
      removeEventListener('resize', place)
    }
  }, [page, box])

  return { card, at }
}
