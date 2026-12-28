// Decides, in the browser and at once, whether to step in. Pure functions.
import { absent, alarm, struggling } from '../../shared/attention.ts'
import type { AttentionSignals, TriggerAction } from '../../shared/types.ts'

export const TIMING = {
  tickMs: 1_000,
  staleSnapshotMs: 30_000, // the reader has gone quiet
  quietMs: 30_000, // the least time between two interruptions
  sameSignMs: 300_000, // someone who stays sleepy is not asked again and again
  goneDwellMs: 600_000, // this long on one paragraph means nobody is reading
  afterCheckinMs: 180_000,
  afterNotNowMs: 300_000,
  afterAssistMs: 60_000,
  unansweredMs: 120_000, // an ignored question closes itself
}

const USUAL_MS_PER_WORD = 300 // until the reader's own pace is known

/** How long the page may sit still before asking: the time needed to read what is on screen. */
export function stillWait(screenWords: number, msPerWord: number, ignored: boolean) {
  const reading = screenWords * (msPerWord || USUAL_MS_PER_WORD)
  return Math.min(240_000, Math.max(30_000, reading)) * (ignored ? 2 : 1)
}

/**
 * How long a page needs before it can count as read: most of its reading time, more if it is hard.
 * `hard` is the page's average difficulty, 0 to 1, once rated.
 */
export function readNeedMs(words: number, msPerWord: number, hard: number | undefined) {
  const difficulty = 1 + ((hard ?? 0.5) - 0.5) * 0.8 // 0.6 for the easiest, 1.4 for the hardest
  return Math.min(180_000, Math.max(6_000, words * (msPerWord || USUAL_MS_PER_WORD) * 0.6 * difficulty))
}

/** Eyes moving like reading may delay the nudge, up to twice the wait, so a false reading cannot mute it. */
export const stillDue = (stillMs: number, wait: number, sweeps: number) =>
  stillMs >= wait && (sweeps < 2 || stillMs >= wait * 2)

export type Moment = {
  now: number
  text: string
  snapshotAt: number
  visible: boolean
  paused: boolean
  unavailable: boolean
  checkinActive: boolean
  cooldownUntil: number
  lastInterruptAt: number
  signals: AttentionSignals
  hard?: number // chance the paragraph is hard, once the page is rated
  ignoresHelp: boolean
}

/** Waits less on a hard paragraph, longer on an easy one or for a reader who turns help away. */
export function patience(hard: number | undefined, ignoresHelp: boolean) {
  const difficulty = hard === undefined ? 1 : hard >= 0.7 ? 0.7 : hard <= 0.3 ? 1.3 : 1
  return difficulty * (ignoresHelp ? 1.5 : 1)
}

export function nextStep(m: Moment): { action: TriggerAction; reason: string } | null {
  if (m.unavailable || m.paused || !m.visible || m.checkinActive) return null
  if (!m.text.trim() || m.now - m.snapshotAt > TIMING.staleSnapshotMs) return null
  if (absent(m.signals) || m.now - m.lastInterruptAt < TIMING.quietMs) return null // absence is called out

  const sign = alarm(m.signals) // a clear sign does not wait out the longer cooldowns
  if (sign) return { action: 'voice_check_in', reason: sign }

  if (m.now < m.cooldownUntil || m.signals.dwellMs >= TIMING.goneDwellMs) return null
  const pace = { ...m.signals, patience: patience(m.hard, m.ignoresHelp) }
  return struggling(pace, m.text) ? { action: 'left_panel_assist', reason: 'struggling' } : null
}
