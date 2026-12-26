// Every query is scoped by user_id so one reader can never reach another's books.
import type { BookProgress, BookProgressInput } from '../../shared/types.ts'

const COLUMNS = `doc_id AS docId, file_fingerprint AS fileFingerprint, title, page_count AS pageCount,
  last_page AS lastPage, scroll_ratio AS scrollRatio, seconds_read AS secondsRead, updated_at AS updatedAt`

export async function listBooks(db: Env['DB'], userId: string) {
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM books WHERE user_id = ? ORDER BY updated_at DESC`)
    .bind(userId)
    .all<BookProgress>()
  return results
}

export const findBook = (db: Env['DB'], userId: string, docId: string) =>
  db
    .prepare(`SELECT ${COLUMNS} FROM books WHERE user_id = ? AND doc_id = ?`)
    .bind(userId, docId)
    .first<BookProgress>()

export const saveBook = (db: Env['DB'], userId: string, docId: string, book: BookProgressInput) =>
  db
    .prepare(
      `INSERT INTO books (user_id, doc_id, file_fingerprint, title, page_count, last_page, scroll_ratio,
         seconds_read, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, doc_id) DO UPDATE SET
         file_fingerprint = excluded.file_fingerprint,
         title = excluded.title,
         page_count = excluded.page_count,
         last_page = excluded.last_page,
         scroll_ratio = excluded.scroll_ratio,
         seconds_read = MAX(books.seconds_read, excluded.seconds_read),
         updated_at = excluded.updated_at
       RETURNING ${COLUMNS}`,
    )
    .bind(
      userId,
      docId,
      book.fileFingerprint,
      book.title,
      book.pageCount,
      book.lastPage,
      book.scrollRatio,
      book.secondsRead,
      Date.now(),
    )
    .first<BookProgress>()

export const deleteBook = (db: Env['DB'], userId: string, docId: string) =>
  db.prepare('DELETE FROM books WHERE user_id = ? AND doc_id = ?').bind(userId, docId).run()
