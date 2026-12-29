import type { Baseline, NudgeKind, NudgeReport, SessionReport } from '../../shared/types.ts'

const MIN_PARAGRAPHS = 20 // fewer than this says little about a reader's pace
const RECENT_PARAGRAPHS = 500 // enough for a pace, however long the book

export async function saveSession(db: Env['DB'], userId: string, id: string, s: SessionReport) {
  const now = Date.now()
  const session = db
    .prepare(
      `INSERT INTO reading_sessions (id, user_id, doc_id, started_at, updated_at, source, active_ms, yawns,
       eyes_closed, looked_away) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, id) DO UPDATE SET updated_at = excluded.updated_at, source = excluded.source,
       active_ms = MAX(active_ms, excluded.active_ms), yawns = MAX(yawns, excluded.yawns),
       eyes_closed = MAX(eyes_closed, excluded.eyes_closed), looked_away = MAX(looked_away, excluded.looked_away)`,
    )
    .bind(id, userId, s.docId, now, now, s.source, s.activeMs, s.yawns, s.eyesClosed, s.lookedAway)
  // One statement however long the sitting is; rows that have not grown are left alone.
  const reads = db
    .prepare(
      `INSERT INTO paragraph_reads (user_id, session_id, doc_id, page, block, words, ms, rereads)
       SELECT ?1, ?2, ?3, value ->> 'page', value ->> 'block', value ->> 'words', value ->> 'ms', value ->> 'rereads'
       FROM json_each(?4) WHERE true
       ON CONFLICT (user_id, session_id, page, block) DO UPDATE SET ms = excluded.ms, rereads = excluded.rereads
       WHERE excluded.ms > ms OR excluded.rereads > rereads`,
    )
    .bind(userId, id, s.docId, JSON.stringify(s.paragraphs))
  await db.batch([session, reads])
}

export const saveNudge = (db: Env['DB'], userId: string, n: NudgeReport) =>
  db
    .prepare('INSERT INTO nudges (user_id, session_id, doc_id, kind, response, at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(userId, n.sessionId, n.docId, n.kind, n.response, Date.now())
    .run()

/** The reader's usual pace on this book, and which nudges they keep turning away. */
export async function baseline(db: Env['DB'], userId: string, docId: string): Promise<Omit<Baseline, 'recording'>> {
  const paces = async () => {
    const { results } = await db
      .prepare(
        `SELECT CAST(ms AS REAL) / words AS pace FROM paragraph_reads
         WHERE user_id = ? AND doc_id = ? AND words >= 20 AND ms BETWEEN 2000 AND 600000
         ORDER BY rowid DESC LIMIT ${RECENT_PARAGRAPHS}`,
      )
      .bind(userId, docId)
      .all<{ pace: number }>()
    return results.map((r) => r.pace).sort((a, b) => a - b)
  }
  const ignored = async (kind: NudgeKind) => {
    const { results } = await db
      .prepare('SELECT response FROM nudges WHERE user_id = ? AND doc_id = ? AND kind = ? ORDER BY at DESC LIMIT 3')
      .bind(userId, docId, kind)
      .all<{ response: string }>()
    return results.length === 3 && results.every((r) => r.response === 'dismissed')
  }
  const [found, still, help] = await Promise.all([paces(), ignored('still'), ignored('help')])
  const median = found.length >= MIN_PARAGRAPHS ? found[Math.floor(found.length / 2)]! : 0
  return { msPerWord: Math.round(median), ignored: { still, help } }
}

/** All of a reader's history, or one book's. */
export const forgetting = (db: Env['DB'], userId: string, docId?: string) =>
    ['reading_sessions', 'paragraph_reads', 'nudges'].map((table) =>
      docId
        ? db.prepare(`DELETE FROM ${table} WHERE user_id = ? AND doc_id = ?`).bind(userId, docId)
        : db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).bind(userId),
    )

export const forget = (db: Env['DB'], userId: string) => db.batch(forgetting(db, userId))
