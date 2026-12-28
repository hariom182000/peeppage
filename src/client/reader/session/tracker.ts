// Pure attention bookkeeping: dwell time, going back over a block, looking away.

export type BlockRef = { page: number; index: number }

export type Tick = {
  dt: number // ms since the previous tick
  block: BlockRef | null // block the reader is on, if known
  active: boolean // tab visible and the reader is present
  offPage: boolean // gaze is off the page (always false for the scroll fallback)
}

const order = (b: BlockRef) => b.page * 1e6 + b.index
/** A new block must hold this long before it counts, so gaze jitter is ignored. */
const SETTLE_MS = 800

export function createTracker() {
  const visited = new Set<number>()
  const regressions = new Map<number, number>()
  const spent = new Map<number, number>() // total per paragraph, however often the gaze leaves it
  let current: BlockRef | null = null
  let candidate: number | null = null
  let candidateMs = 0
  let offMs = 0
  let endedOffMs = 0

  return {
    get block() {
      return current
    },
    update({ dt, block, active, offPage }: Tick) {
      if (offPage) {
        offMs += dt
        return
      }
      if (offMs) {
        endedOffMs = Math.max(endedOffMs, offMs)
        offMs = 0
      }
      if (!active || !block) return
      const key = order(block)
      if (current && key === order(current)) {
        candidate = null
        spent.set(key, (spent.get(key) ?? 0) + dt)
        return
      }
      if (candidate !== key) {
        candidate = key
        candidateMs = 0
      }
      candidateMs += dt
      if (current && candidateMs < SETTLE_MS) return
      if (current && key < order(current) && visited.has(key)) {
        regressions.set(key, (regressions.get(key) ?? 0) + 1)
      }
      current = block
      visited.add(key)
      spent.set(key, (spent.get(key) ?? 0) + candidateMs)
      candidate = null
    },
    /** Reports a look-away once, even if it ended before this sample. */
    sample() {
      const lookAwayMs = Math.max(offMs, endedOffMs)
      endedOffMs = 0
      return {
        dwellMs: Math.round(current ? (spent.get(order(current)) ?? 0) : 0),
        lookAwayMs: Math.round(lookAwayMs),
        regressions: current ? (regressions.get(order(current)) ?? 0) : 0,
      }
    },
  }
}
