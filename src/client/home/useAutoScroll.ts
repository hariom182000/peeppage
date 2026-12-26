import { useEffect, useRef } from 'react'

const EVERY = 2800

/** Moves an overflowing row along by one book, back to the start at the end; waits while in use. */
export function useAutoScroll() {
  const row = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      const el = row.current
      if (!el || el.scrollWidth <= el.clientWidth || el.matches(':hover, :focus-within')) return
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
      const step = (el.firstElementChild?.clientWidth ?? 0) + parseFloat(getComputedStyle(el).columnGap)
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' })
    }, EVERY)
    return () => clearInterval(timer)
  }, [])

  return row
}
