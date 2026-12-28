import { useEffect, useRef, useState } from 'react'
import { BACK } from '../roomSlots.ts'
import { stillDue } from './schedule.ts'

const GAP_MS = 30_000 // between one reminder and the next, so it stays a nudge
const MOVES = ['scroll', 'wheel', 'keydown', 'pointerdown', 'touchmove', BACK]

/**
 * True once the page has sat still for longer than its text takes to read; any movement clears it.
 * The clock keeps running while another card is up, so an ignored one does not restart it.
 */
export function useStillness(enabled: boolean, wait: () => number, sweeps: number) {
  const [still, setStill] = useState(false)
  const movedAt = useRef(performance.now())
  const shownAt = useRef(-GAP_MS)
  const latest = useRef({ wait, sweeps })
  latest.current = { wait, sweeps }

  useEffect(() => {
    const moved = () => {
      movedAt.current = performance.now()
      setStill(false)
    }
    // Capture: the reader scrolls its own element, and scroll events don't bubble.
    MOVES.forEach((type) => addEventListener(type, moved, { capture: true, passive: true }))
    return () => MOVES.forEach((type) => removeEventListener(type, moved, { capture: true }))
  }, [])

  useEffect(() => {
    if (!enabled) return
    const timer = setInterval(() => {
      const now = performance.now()
      if (document.visibilityState !== 'visible') return void (movedAt.current = now)
      const { wait, sweeps } = latest.current
      if (now - shownAt.current < GAP_MS || !stillDue(now - movedAt.current, wait(), sweeps)) return
      shownAt.current = now
      setStill(true)
    }, 1_000)
    return () => {
      clearInterval(timer)
      setStill(false)
    }
  }, [enabled])

  return { still, clear: () => setStill(false) }
}
