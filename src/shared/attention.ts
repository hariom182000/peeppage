// The signs that need no model to judge. Browser and server share these thresholds.
import type { AttentionSignals } from './types.ts'

export const EYES_CLOSED_MS = 4_000 // much longer than a blink
export const HEAD_AWAY_MS = 6_000 // longer than a glance at a notebook or phone
export const GONE_MS = 120_000 // past this the reader has left, so stay quiet
export const YAWNS = 2 // within five minutes
export const DROWSY_SHARE = 0.2 // of the last minute with eyes shut

type Signs = Pick<AttentionSignals, 'eyesClosedMs' | 'headAwayMs' | 'yawns' | 'eyesClosedShare'> &
  Partial<Pick<AttentionSignals, 'outOfViewMs' | 'lookAwayMs'>>

export const LOOKED_AWAY_MS = 5_000 // gaze off the page with the head still

/** Why the reader is not looking at all, or null. These get a call, not a question about the text. */
export function absence(signs: Signs): string | null {
  const reason = alarm(signs)
  if (reason === 'eyes closed' || reason === 'out of view' || reason === 'head turned away') return reason
  const off = signs.lookAwayMs ?? 0
  return off >= LOOKED_AWAY_MS && off < GONE_MS ? 'looked away' : null
}

export const absent = (signs: Signs) => absence(signs) !== null

const BUFFER_MS = 20_000 // to pause and think before anyone asks

/** How long to leave a reader on a text: time to read it, more the harder it is, and room to think. */
export function stuckAfter(words: number, msPerWord = 0, hard = 0.5) {
  // Their own pace once known, kept within what reading for understanding can be.
  const reading = words * Math.min(600, Math.max(250, msPerWord || 300))
  return Math.min(240_000, reading + reading * hard + BUFFER_MS)
}

type Pace = Pick<AttentionSignals, 'dwellMs' | 'regressions'> &
  Partial<Pick<AttentionSignals, 'usualMsPerWord' | 'patience'>> & { hard?: number; wordsInView?: number }

/** `wordsInView` is for when only scrolling is known: the reader may be anywhere on the screen. */
export function struggling({ dwellMs, regressions, usualMsPerWord, patience, hard, wordsInView = 0 }: Pace, text: string) {
  if (text.trim().length < 40) return false
  const words = Math.max(text.trim().split(/\s+/).length, wordsInView)
  const wait = stuckAfter(words, usualMsPerWord, hard) * (patience || 1)
  return dwellMs >= wait || (regressions >= 3 && dwellMs >= wait / 2) // going back again and again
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
