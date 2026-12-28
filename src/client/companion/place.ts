// Where a card goes so it sits beside its paragraph, and the arrow that joins them. Pure.
export type Rect = { left: number; top: number; right: number; bottom: number }
export type Arrow = { from: [number, number]; to: [number, number] }
export type Placement = { left: number; top: number; width: number; arrow: Arrow }

/** Once down, the card and the arrow's start stay put; only its tip follows the text. */
export const hold = (held: Placement, now: Placement): Placement => ({
  ...held,
  arrow: { from: held.arrow.from, to: now.arrow.to },
})

const WIDE = 352
const NARROW = 256
const GAP = 48 // room for the arrow
const EDGE = 12
const HEADER = 72

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(n, Math.max(low, high)))

export function place(text: Rect, pageRight: number, height: number, view: { width: number; height: number }): Placement {
  const middle = (text.top + text.bottom) / 2
  const right = view.width - text.right - GAP - EDGE
  const left = text.left - GAP - EDGE

  // At a side, over a panel if need be: the text is what must stay clear.
  if (Math.max(right, left) >= NARROW) {
    const onRight = right >= NARROW
    const width = Math.min(WIDE, onRight ? right : left)
    const x = onRight ? Math.min(Math.max(pageRight + EDGE, text.right + GAP), view.width - width - EDGE) : text.left - GAP - width
    const top = clamp(middle - height / 3, HEADER, view.height - height - EDGE)
    const y = clamp(middle, top + 28, top + height - 28)
    const to: [number, number] = [onRight ? text.right + 6 : text.left - 6, clamp(middle, text.top, text.bottom)]
    return { left: x, top, width, arrow: { from: [onRight ? x : x + width, y], to } }
  }

  // A narrow screen: below the text, or above it when there is more room there.
  const width = Math.min(WIDE, view.width - EDGE * 2)
  const x = clamp((text.left + text.right) / 2 - width / 2, EDGE, view.width - width - EDGE)
  const below = view.height - text.bottom >= text.top - HEADER
  const top = clamp(below ? text.bottom + GAP : text.top - GAP - height, HEADER, view.height - height - EDGE)
  const centre = x + width / 2
  return {
    left: x,
    top,
    width,
    arrow: { from: [centre, below ? top : top + height], to: [centre, below ? text.bottom + 6 : text.top - 6] },
  }
}
