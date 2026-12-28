// Lights the paragraph a card is about: everything else dims, and a marker runs down its lines.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Box } from '../contract.ts'
import { findRange } from './textRanges.ts'

const at = ({ left, top, right, bottom }: Box): CSSProperties => ({
  left: `${left * 100}%`,
  top: `${top * 100}%`,
  width: `${(right - left) * 100}%`,
  height: `${(bottom - top) * 100}%`,
})

const toBox = (r: DOMRect, area: DOMRect): Box => ({
  left: (r.left - area.left) / area.width,
  top: (r.top - area.top) / area.height,
  right: (r.right - area.left) / area.width,
  bottom: (r.bottom - area.top) / area.height,
})

const join = (a: Box, b: Box): Box => ({
  left: Math.min(a.left, b.left),
  top: Math.min(a.top, b.top),
  right: Math.max(a.right, b.right),
  bottom: Math.max(a.bottom, b.bottom),
})

/** Pieces of text gathered into one box for each printed line, in reading order. */
function asLines(pieces: Box[], height: number): Box[] {
  const lines = new Map<number, Box>()
  for (const piece of pieces) {
    const key = Math.round((((piece.top + piece.bottom) / 2) * height) / 8)
    const line = lines.get(key)
    lines.set(key, line ? join(line, piece) : piece)
  }
  return [...lines.values()].sort((a, b) => a.top - b.top)
}

/** The quoted words if they are on this page, otherwise every line of the paragraph. */
function linesToMark(page: HTMLElement, box: Box, quotes: string[]): Box[] {
  const area = page.getBoundingClientRect()
  const pieces = (rects: Iterable<DOMRect>) => [...rects].filter((r) => r.width).map((r) => toBox(r, area))
  const quoted = quotes.flatMap((q) => pieces(findRange(page, q)?.getClientRects() ?? []))
  if (quoted.length) return asLines(quoted, area.height)
  const inside = pieces([...page.querySelectorAll('.textLayer span')].map((s) => s.getBoundingClientRect())).filter((p) => {
    const middle = (p.top + p.bottom) / 2
    return middle >= box.top && middle <= box.bottom && p.right >= box.left && p.left <= box.right
  })
  return inside.length ? asLines(inside, area.height) : [box]
}

export function Spotlight({ page, box, quotes }: { page: HTMLElement; box: Box; quotes: string[] }) {
  const lines = useMemo(() => linesToMark(page, box, quotes), [page, box, quotes])
  const step = Math.min(0.5, 3 / lines.length) // one line after another, the whole paragraph within 3s
  // Scrolled away from: stop dimming, or every page is left dark with nothing lit.
  const light = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), { root: page.closest('.reader-scroll') })
    observer.observe(light.current!)
    return () => observer.disconnect()
  }, [page])
  return (
    <>
      <div ref={light} className={seen ? 'para-light' : 'para-light para-unseen'} style={at(lines.reduce(join, box))} />
      {lines.map((line, i) => (
        <div
          key={`${quotes.join()}${i}`}
          className="para-line"
          style={{ ...at(line), animationDelay: `${0.25 + i * step}s`, animationDuration: `${step}s` }}
        />
      ))}
    </>
  )
}
