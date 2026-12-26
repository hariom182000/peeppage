import { useEffect, useRef } from 'react'

/** Marks a list once it scrolls into view, so CSS can bring its items in one by one. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.reveal = 'wait'
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      el.dataset.reveal = 'go'
      observer.disconnect()
    }, { rootMargin: '0px 0px -35% 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return ref
}
