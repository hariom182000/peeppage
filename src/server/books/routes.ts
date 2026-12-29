// requireUser is applied to /api/books/* in src/index.ts and also ensures the schema exists.
import { Hono } from 'hono'
import type { AppEnv } from '../env.ts'
import { forgetting } from '../history/repository.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { isDocId, parseBook } from './input.ts'
import { addMark, deleteNote, deletingMarks, editNote, listMarks, parseMark, parseNoteText } from './marks.ts'
import { deletingBook, findBook, listBooks, saveBook } from './repository.ts'

export const books = new Hono<AppEnv>()

books.get('/', async (c) => c.json({ books: await listBooks(c.env.DB, c.var.userId) }))

books.get('/:docId', async (c) => {
  const book = await findBook(c.env.DB, c.var.userId, c.req.param('docId'))
  return book ? c.json({ book }) : fail(c, 'not found', 404)
})

books.put('/:docId', limitBody(8192), async (c) => {
  const docId = c.req.param('docId')
  if (!isDocId(docId)) return fail(c, 'invalid docId', 400)
  const input = parseBook(await readJson(c))
  if (typeof input === 'string') return fail(c, `invalid ${input}`, 400)
  return c.json({ book: await saveBook(c.env.DB, c.var.userId, docId, input) })
})

books.get('/:docId/marks', async (c) =>
  c.json({ marks: await listMarks(c.env.DB, c.var.userId, c.req.param('docId')) }),
)

books.post('/:docId/marks', limitBody(16_384), async (c) => {
  const docId = c.req.param('docId')
  const mark = parseMark(docId, await readJson(c))
  if (!mark) return fail(c, 'invalid mark', 400)
  const saved = await addMark(c.env.DB, c.var.userId, docId, mark)
  return saved ? c.json({ id: saved.id }) : fail(c, 'no room for more', 409)
})

books.patch('/:docId/marks/:id', limitBody(16_384), async (c) => {
  const text = parseNoteText(await readJson(c))
  if (!text) return fail(c, 'invalid note', 400)
  const found = await editNote(c.env.DB, c.var.userId, Number(c.req.param('id')), text)
  return found ? c.json({ ok: true }) : fail(c, 'not found', 404)
})

books.delete('/:docId/marks/:id', async (c) => {
  await deleteNote(c.env.DB, c.var.userId, Number(c.req.param('id')))
  return c.json({ ok: true })
})

// The book, its saved questions and its reading history go together or not at all.
books.delete('/:docId', async (c) => {
  const { DB } = c.env
  const [userId, docId] = [c.var.userId, c.req.param('docId')]
  await DB.batch([deletingMarks(DB, userId, docId), deletingBook(DB, userId, docId), ...forgetting(DB, userId, docId)])
  return c.json({ ok: true })
})
