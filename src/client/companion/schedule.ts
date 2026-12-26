// When may we ask the gate, and how long to stay quiet afterwards. Pure functions.
import type { AttentionSignals } from '../../shared/types.ts'

export const TIMING = {
  tickMs: 2_000,
  gateIntervalMs: 12_000, // at most one gate request per interval
  maxBackoffMs: 120_000,
  staleSnapshotMs: 30_000, // the reader has gone quiet
  minDwellMs: 5_000, // below all of these there is nothing worth scoring
  minLookAwayMs: 3_000,
  afterCheckinMs: 180_000,
  afterNotNowMs: 300_000,
  afterAssistMs: 60_000,
  unansweredMs: 120_000, // an ignored question closes itself
}

export type GateConditions = {
  now: number
  hasText: boolean
  snapshotAt: number
  visible: boolean
  paused: boolean
  unavailable: boolean
  checkinActive: boolean
  inFlight: boolean
  cooldownUntil: number
  lastRequestAt: number
  failures: number
  signals: AttentionSignals
}

export function gateInterval(failures: number): number {
  return Math.min(TIMING.gateIntervalMs * 2 ** failures, TIMING.maxBackoffMs)
}

export function shouldAskGate(c: GateConditions): boolean {
  if (c.unavailable || c.paused || !c.visible || c.checkinActive || c.inFlight) return false
  if (!c.hasText || c.now - c.snapshotAt > TIMING.staleSnapshotMs) return false
  if (c.now < c.cooldownUntil || c.now - c.lastRequestAt < gateInterval(c.failures)) return false
  const { dwellMs, lookAwayMs, regressions } = c.signals
  return dwellMs >= TIMING.minDwellMs || lookAwayMs >= TIMING.minLookAwayMs || regressions > 0
}
