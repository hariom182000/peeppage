import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Box } from '../contract.ts'
import { hold, place, type Placement } from './place.ts'

const ROOM_TO_GROW = 380 // an answer makes the card taller; it grows downward from where it was put

export type Anchor = { page: number; box: Box }

export const pageElement = (page: number) => document.querySelector<HTMLElement>(`.reader-page[data-page="${page}"]`)

/** Puts a card beside the lit text and leaves it there. `marks` re-aims the arrow when they change. */
export function useBeside(card: RefObject<HTMLElement | null>, anchor: Anchor | undefined, marks: unknown) {
  const [placed, setPlaced] = useState<Placement & { lost?: boolean }>()
  const held = useRef<{ anchor: Anchor; at: Placement }>(undefined)

  useLayoutEffect(() => {
    if (!anchor) return
    const update = () => {
      const el = card.current
      const page = pageElement(anchor.page)
      const text = page?.querySelector('.para-light')?.getBoundingClientRect()
      if (!el || !page || !text) return
      // Scrolled out of sight: keep the card, drop the arrow rather than point at nothing.
      if (text.bottom < 60 || text.top > innerHeight) return setPlaced((p) => p && { ...p, lost: true })
      const view = { width: innerWidth, height: innerHeight }
      const now = place(text, page.getBoundingClientRect().right, Math.max(el.offsetHeight, ROOM_TO_GROW), view)
      if (held.current?.anchor !== anchor) held.current = { anchor, at: now }
      setPlaced(hold(held.current.at, now))
    }
    const resize = () => {
      held.current = undefined // a different window: place it afresh
      update()
    }
    update()
    const resized = new ResizeObserver(update)
    if (card.current) resized.observe(card.current)
    // Capture: the book scrolls its own element, and scroll events don't bubble.
    addEventListener('scroll', update, { capture: true, passive: true })
    addEventListener('resize', resize)
    return () => {
      resized.disconnect()
      removeEventListener('scroll', update, { capture: true })
      removeEventListener('resize', resize)
    }
  }, [card, anchor, marks])

  return anchor ? placed : undefined // a pill must not inherit a card's place
}
