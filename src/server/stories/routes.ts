import { Hono } from 'hono'
import { requireUser } from '../auth/require-user.ts'
import { ensureSchema } from '../db/schema.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { parseStory } from './input.ts'
import { deleteOwn, insertStory, listApproved, listOwn } from './repository.ts'

export const stories = new Hono<AppEnv>()

stories.get('/', async (c) => {
  await ensureSchema(c.env.DB)
  return c.json({ stories: await listApproved(c.env.DB) })
})

stories.get('/mine', requireUser, async (c) => c.json({ stories: await listOwn(c.env.DB, c.var.userId) }))

stories.post('/', requireUser, limitBody(8192), async (c) => {
  const input = parseStory(await readJson(c))
  if (typeof input === 'string') return fail(c, input, 400)
  const story = await insertStory(c.env.DB, c.var.userId, input)
  return story ? c.json({ story }, 201) : fail(c, 'you already have a story waiting for review', 409)
})

// Withdrawing consent removes pending and published stories alike.
stories.delete('/mine', requireUser, async (c) => {
  await deleteOwn(c.env.DB, c.var.userId)
  return c.json({ ok: true })
})
