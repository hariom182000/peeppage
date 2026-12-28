// The signs that need no model to judge. Browser and server share these thresholds.
import type { AttentionSignals } from './types.ts'

export const EYES_CLOSED_MS = 4_000 // much longer than a blink
export const HEAD_AWAY_MS = 10_000 // longer than a glance at a notebook or phone
export const GONE_MS = 120_000 // past this the reader has left, so stay quiet
export const YAWNS = 2 // within five minutes
export const DROWSY_SHARE = 0.2 // of the last minute with eyes shut

type Signs = Pick<AttentionSignals, 'eyesClosedMs' | 'headAwayMs' | 'yawns' | 'eyesClosedShare'> &
  Partial<Pick<AttentionSignals, 'outOfViewMs' | 'lookAwayMs'>>

export const LOOKED_AWAY_MS = 8_000 // gaze off the page with the head still

/** Why the reader is not looking at all, or null. These get a call, not a question about the text. */
export function absence(signs: Signs): string | null {
  const reason = alarm(signs)
  if (reason === 'eyes closed' || reason === 'out of view' || reason === 'head turned away') return reason
  const off = signs.lookAwayMs ?? 0
  return off >= LOOKED_AWAY_MS && off < GONE_MS ? 'looked away' : null
}

export const absent = (signs: Signs) => absence(signs) !== null

type Pace = Pick<AttentionSignals, 'dwellMs' | 'regressions'> &
  Partial<Pick<AttentionSignals, 'usualMsPerWord' | 'patience'>>

export function struggling({ dwellMs, regressions, usualMsPerWord, patience }: Pace, text: string) {
  const words = text.trim().split(/\s+/).length
  // Against the reader's own pace once known: twice as long as usual. A general guess before that.
  const usual = usualMsPerWord
    ? Math.min(90_000, Math.max(10_000, words * usualMsPerWord * 2))
    : Math.min(60_000, Math.max(15_000, words * 400))
  const patient = usual * (patience || 1)
  return text.trim().length >= 40 && (dwellMs >= patient || (regressions >= 2 && dwellMs >= 8_000))
}

/** Why the reader clearly needs a check-in, or null. */
export function alarm({ eyesClosedMs, headAwayMs, outOfViewMs = 0, yawns, eyesClosedShare }: Signs): string | null {
  if (headAwayMs >= GONE_MS || eyesClosedMs >= GONE_MS) return null
  if (eyesClosedMs >= EYES_CLOSED_MS) return 'eyes closed'
  if (outOfViewMs >= HEAD_AWAY_MS) return 'out of view'
  if (headAwayMs >= HEAD_AWAY_MS) return 'head turned away'
  if (eyesClosedShare >= DROWSY_SHARE) return 'drowsy'
  return yawns >= YAWNS ? 'yawning' : null
}
