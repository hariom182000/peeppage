import type { Baseline, NudgeKind, NudgeReport, SessionReport } from '../../shared/types.ts'

const MIN_PARAGRAPHS = 20 // fewer than this says little about a reader's pace

export async function saveSession(db: Env['DB'], userId: string, id: string, s: SessionReport) {
  const now = Date.now()
  const session = db
    .prepare(
      `INSERT INTO reading_sessions (id, user_id, doc_id, started_at, updated_at, source, active_ms, yawns,
       eyes_closed, looked_away) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, id) DO UPDATE SET updated_at = excluded.updated_at, source = excluded.source,
       active_ms = excluded.active_ms, yawns = excluded.yawns, eyes_closed = excluded.eyes_closed,
       looked_away = excluded.looked_away`,
    )
    .bind(id, userId, s.docId, now, now, s.source, s.activeMs, s.yawns, s.eyesClosed, s.lookedAway)
  const paragraph = db.prepare(
    `INSERT INTO paragraph_reads (user_id, session_id, doc_id, page, block, words, ms, rereads)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id, session_id, page, block) DO UPDATE SET ms = excluded.ms, rereads = excluded.rereads`,
  )
  const reads = s.paragraphs.map((p) =>
    paragraph.bind(userId, id, s.docId, p.page, p.block, p.words, p.ms, p.rereads))
  await db.batch([session, ...reads])
}

export const saveNudge = (db: Env['DB'], userId: string, n: NudgeReport) =>
  db
    .prepare('INSERT INTO nudges (user_id, session_id, doc_id, kind, response, at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(userId, n.sessionId, n.docId, n.kind, n.response, Date.now())
    .run()

/** The reader's usual pace on this book, and which nudges they keep turning away. */
export async function baseline(db: Env['DB'], userId: string, docId: string): Promise<Omit<Baseline, 'recording'>> {
  const { results: paces } = await db
    .prepare(
      `SELECT CAST(ms AS REAL) / words AS pace FROM paragraph_reads
       WHERE user_id = ? AND doc_id = ? AND words >= 20 AND ms BETWEEN 2000 AND 600000 ORDER BY pace`,
    )
    .bind(userId, docId)
    .all<{ pace: number }>()
  const median = paces.length >= MIN_PARAGRAPHS ? paces[Math.floor(paces.length / 2)]!.pace : 0

  const ignored = async (kind: NudgeKind) => {
    const { results } = await db
      .prepare('SELECT response FROM nudges WHERE user_id = ? AND doc_id = ? AND kind = ? ORDER BY at DESC LIMIT 3')
      .bind(userId, docId, kind)
      .all<{ response: string }>()
    return results.length === 3 && results.every((r) => r.response === 'dismissed')
  }
  return { msPerWord: Math.round(median), ignored: { still: await ignored('still'), help: await ignored('help') } }
}

/** All of a reader's history, or one book's. */
export const forget = (db: Env['DB'], userId: string, docId?: string) =>
  db.batch(
    ['reading_sessions', 'paragraph_reads', 'nudges'].map((table) =>
      docId
        ? db.prepare(`DELETE FROM ${table} WHERE user_id = ? AND doc_id = ?`).bind(userId, docId)
        : db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).bind(userId),
    ),
  )
