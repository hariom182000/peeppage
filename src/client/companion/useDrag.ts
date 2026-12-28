// Lets a card be picked up by its `.drag-handle`; `onMove` hears how high it is being held.
import { useState, type PointerEvent } from 'react'

export function useDrag(onMove?: (clientY: number) => void) {
  const [held, setHeld] = useState<{ left: number; top: number; dx: number; dy: number } | null>(null)

  if (!onMove) return { dragged: null, handlers: {} }
  return {
    dragged: held && { left: held.left, top: held.top },
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        const target = e.target as Element
        if (e.button !== 0 || !target.closest('.drag-handle') || target.closest('button')) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        const { left, top } = e.currentTarget.getBoundingClientRect()
        setHeld({ left, top, dx: e.clientX - left, dy: e.clientY - top })
      },
      onPointerMove(e: PointerEvent) {
        if (!held) return
        setHeld({ ...held, left: e.clientX - held.dx, top: e.clientY - held.dy })
        onMove(e.clientY)
      },
      onPointerUp: () => setHeld(null),
      onPointerCancel: () => setHeld(null),
    },
  }
}
