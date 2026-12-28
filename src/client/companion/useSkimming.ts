import { useEffect, useState } from 'react'

const WINDOW_MS = 6_000
const SCREENS = 2.5 // this much text in that time was not read
const GAP_MS = 60_000

/** True when the page is being flicked through. Jumps made with the page buttons don't count. */
export function useSkimming(enabled: boolean) {
  const [skimming, setSkimming] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const last = new WeakMap<Element, number>()
    let moves: { at: number; screens: number }[] = []
    let shownAt = -GAP_MS
    const onScroll = ({ target }: Event) => {
      // Only the book counts: the margin and the shelf scroll too.
      if (!(target instanceof Element) || !target.matches('.reader-scroll') || !target.clientHeight) return
      const step = Math.abs(target.scrollTop - (last.get(target) ?? target.scrollTop)) / target.clientHeight
      last.set(target, target.scrollTop)
      const now = performance.now()
      moves = [...moves.filter((m) => now - m.at < WINDOW_MS), { at: now, screens: step > 1.5 ? 0 : step }]
      if (now - shownAt < GAP_MS || moves.reduce((sum, m) => sum + m.screens, 0) < SCREENS) return
      shownAt = now
      setSkimming(true)
    }
    addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      removeEventListener('scroll', onScroll, { capture: true })
      setSkimming(false)
    }
  }, [enabled])

  return { skimming, clear: () => setSkimming(false) }
}
