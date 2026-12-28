// requireUser is applied to /api/books/* in src/index.ts and also ensures the schema exists.
import { Hono } from 'hono'
import type { AppEnv } from '../env.ts'
import { forget } from '../history/repository.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { isDocId, parseBook } from './input.ts'
import { deleteBook, findBook, listBooks, saveBook } from './repository.ts'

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

books.delete('/:docId', async (c) => {
  await deleteBook(c.env.DB, c.var.userId, c.req.param('docId'))
  await forget(c.env.DB, c.var.userId, c.req.param('docId'))
  return c.json({ ok: true })
})
