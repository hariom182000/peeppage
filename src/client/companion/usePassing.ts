// A passing offer: gone after a while unless the pointer is on it, and, if asked, once the reader scrolls.
import { useEffect } from 'react'

export function usePassing(shown: unknown, ms: number, close: () => void, closeOnScroll = false) {
  useEffect(() => {
    if (!shown) return
    const onScroll = ({ target }: Event) => target instanceof Element && target.matches('.reader-scroll') && close()
    let timer = window.setTimeout(function expire() {
      if (document.querySelector('.nudge:hover, .nudge:focus-within')) timer = window.setTimeout(expire, 1_000)
      else close()
    }, ms)
    if (closeOnScroll) addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      clearTimeout(timer)
      removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [shown])
}
