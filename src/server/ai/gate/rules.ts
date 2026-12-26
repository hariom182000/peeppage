import type { GateRequest } from '../../../shared/types.ts'

const COOLDOWN_MS = 90_000
const LOOK_AWAY_MS = 5_000
const GONE_LOOK_AWAY_MS = 120_000 // past this the reader has left, so stay quiet
const GONE_DWELL_MS = 600_000
const MIN_BLOCK_CHARS = 40

/** True when the signals alone show there is no reason to interrupt. */
export function nothingWrong({ signals: s, activeBlock }: GateRequest): boolean {
  const block = activeBlock.trim()
  if (s.msSinceLastInterrupt < COOLDOWN_MS || block.length < MIN_BLOCK_CHARS) return true
  const lookAway = s.source === 'gaze' ? s.lookAwayMs : 0
  if (lookAway >= GONE_LOOK_AWAY_MS || s.dwellMs >= GONE_DWELL_MS) return true
  // 450 ms a word is a slow read with slack; never call under 20 s "stuck".
  const slowMs = Math.min(120_000, Math.max(20_000, block.split(/\s+/).length * 450))
  return s.dwellMs < slowMs && s.regressions < 2 && lookAway < LOOK_AWAY_MS
}
