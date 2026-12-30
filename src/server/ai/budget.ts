// Protects the Sarvam credits (1 credit = 1 rupee). The per-reader caps are roomy enough not to be felt in normal
// use. Accounts are free to create, so the everyone-together caps bound the bill: about 500 credits a day even when
// every call is the longest it can be.
import { log } from '../log.ts'

// Rough cost of one call is beside each. Redo these when prices or the number of readers change.
export const LIMITS = {
  explain: { perMinute: 4, perDay: 15, everyonePerDay: 60 }, // 2 to 3.5 credits: translated and spoken
  voice: { perMinute: 8, perDay: 25, everyonePerDay: 100 }, // 0.4 to 1.2: a question or answer spoken
  notes: { perMinute: 30, perDay: 400, everyonePerDay: 1_500 }, // 0.03: a page's words and questions, loaded ahead
  listen: { perMinute: 8, perDay: 40, everyonePerDay: 150 }, // 0.15: an answer heard
  ask: { perMinute: 6, perDay: 50, everyonePerDay: 250 }, // 0.2: the reader's own question
  text: { perMinute: 20, perDay: 60, everyonePerDay: 250 }, // 0.1: writing
  decision: { perMinute: 60, perDay: 300, everyonePerDay: 1_500 }, // 0.01: rating a page
}
export type Kind = keyof typeof LIMITS

/** Counts one call. False means a limit is reached and the call must not be made. */
export async function spend(db: Env['DB'], userId: string, kind: Kind): Promise<boolean> {
  const now = new Date().toISOString()
  const { perMinute, perDay, everyonePerDay } = LIMITS[kind]
  const caps = [
    { who: userId, period: now.slice(0, 16), cap: perMinute, limit: 'minute' },
    { who: userId, period: now.slice(0, 10), cap: perDay, limit: 'day' },
    { who: 'everyone', period: now.slice(0, 10), cap: everyonePerDay, limit: 'everyone today' },
  ]
  for (const { who, period, cap, limit } of caps) {
    // Counting and checking in one statement, so parallel requests cannot slip past the cap.
    const counted = await db
      .prepare(
        `INSERT INTO ai_usage (scope, period, calls) VALUES (?, ?, 1)
         ON CONFLICT (scope, period) DO UPDATE SET calls = calls + 1 WHERE calls < ? RETURNING calls`,
      )
      .bind(`${who}:${kind}`, period, cap)
      .first<{ calls: number }>()
    // The first call of the day for everyone is a cheap moment to drop counts that can no longer matter.
    if (who === 'everyone' && counted?.calls === 1) {
      await db.prepare('DELETE FROM ai_usage WHERE period < ?').bind(now.slice(0, 10)).run()
    }
    if (!counted) {
      log('budget', { refused: true, kind, limit })
      return false
    }
  }
  return true
}
