// Pages waiting for their words. Every window the reader passes through merges into one set; the nearest
// page ahead goes first, and pages left far behind are dropped (they are asked for again on return).
export function createPageQueue<T>(reach = 4) {
  const waiting = new Map<number, T>()
  let current = 1

  const near = (page: number) => page >= current - 1 && page <= current + reach
  const rank = (page: number) => (page >= current ? page - current : reach + current - page)

  return {
    focus(page: number) {
      current = page
      for (const queued of waiting.keys()) if (!near(queued)) waiting.delete(queued)
    },
    add(page: number, value: T) {
      if (near(page)) waiting.set(page, value)
    },
    next(): T | undefined {
      const [page] = [...waiting.keys()].sort((a, b) => rank(a) - rank(b))
      if (page === undefined) return undefined
      const value = waiting.get(page)
      waiting.delete(page)
      return value
    },
  }
}
