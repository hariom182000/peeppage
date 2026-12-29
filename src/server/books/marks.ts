// Questions, answers and notes saved on a book's paragraphs. Every query is scoped by user_id.
import type { Mark } from '../../shared/types.ts'
import { isDocId } from './input.ts'

const MOST_PER_READER = 5_000

const isFraction = (value: unknown) => typeof value === 'number' && value >= 0 && value <= 1
const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max

export function parseMark(docId: string, body: unknown): Mark | null {
  if (!isDocId(docId) || typeof body !== 'object' || body === null) return null
  const { kind, page, box, question, answer } = body as Record<string, unknown>
  if (kind !== 'ask' && kind !== 'note') return null
  const { left, top, right, bottom } = (box ?? {}) as Record<string, unknown>
  if (!Number.isInteger(page) || (page as number) < 1) return null
  if (![left, top, right, bottom].every(isFraction)) return null
  if (!isText(question, 1_000) || !isText(answer, 4_000)) return null
  return { kind, page: page as number, box: { left, top, right, bottom } as Mark['box'], question, answer }
}

export async function listMarks(db: Env['DB'], userId: string, docId: string): Promise<Mark[]> {
  const { results } = await db
    .prepare('SELECT id, kind, page, box, asked, body FROM marks WHERE user_id = ? AND doc_id = ? ORDER BY id')
    .bind(userId, docId)
    .all<{ id: number; kind: Mark['kind']; page: number; box: string; asked: string; body: string }>()
  return results.map(({ id, kind, page, box, asked, body }) =>
    ({ id, kind, page, box: JSON.parse(box), question: asked, answer: body }))
}

/** Null when this reader's space for marks is full. */
export const addMark = (db: Env['DB'], userId: string, docId: string, mark: Mark) =>
  db
    .prepare(
      `INSERT INTO marks (user_id, doc_id, page, box, kind, asked, body, created_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8
       WHERE (SELECT COUNT(*) FROM marks WHERE user_id = ?1) < ?9 RETURNING id`,
    )
    .bind(userId, docId, mark.page, JSON.stringify(mark.box), mark.kind, mark.question, mark.answer, Date.now(), MOST_PER_READER)
    .first<{ id: number }>()

/** Only notes can be changed: an answer stays as it was given. False when there is no such note. */
export async function editNote(db: Env['DB'], userId: string, id: number, text: string) {
  const { meta } = await db
    .prepare(`UPDATE marks SET body = ? WHERE id = ? AND user_id = ? AND kind = 'note'`)
    .bind(text, id, userId)
    .run()
  return meta.changes > 0
}

export const deleteNote = (db: Env['DB'], userId: string, id: number) =>
  db.prepare(`DELETE FROM marks WHERE id = ? AND user_id = ? AND kind = 'note'`).bind(id, userId).run()

export const parseNoteText = (body: unknown) => {
  const { text } = (body ?? {}) as { text?: unknown }
  return isText(text, 4_000) ? text : null
}

export const deletingMarks = (db: Env['DB'], userId: string, docId: string) =>
  db.prepare('DELETE FROM marks WHERE user_id = ? AND doc_id = ?').bind(userId, docId)
