// requireUser is applied to /api/history/* in src/index.ts and also ensures the schema exists.
import { Hono } from 'hono'
import type { Baseline } from '../../shared/types.ts'
import { findConsent } from '../account/repository.ts'
import { record } from '../ai/record.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { log } from '../log.ts'
import { isSessionId, parseNudge, parseSession } from './input.ts'
import { baseline, forget, saveNudge, saveSession } from './repository.ts'

export const history = new Hono<AppEnv>()

const allowed = async (db: Env['DB'], userId: string) => (await findConsent(db, userId)).history
const REFUSED = 'reading history is switched off'

history.get('/:docId', async (c) => {
  const recording = await allowed(c.env.DB, c.var.userId)
  const found = recording
    ? await baseline(c.env.DB, c.var.userId, c.req.param('docId'))
    : { msPerWord: 0, ignored: { still: false, help: false } }
  return c.json<Baseline>({ recording, ...found })
})

history.put('/sessions/:id', limitBody(256 * 1024), async (c) => {
  if (!(await allowed(c.env.DB, c.var.userId))) return fail(c, REFUSED, 403)
  const id = c.req.param('id')
  const report = parseSession(await readJson(c))
  if (!isSessionId(id) || !report) return fail(c, 'invalid request', 400)
  await saveSession(c.env.DB, c.var.userId, id, report)
  return c.json({ ok: true })
})

history.post('/nudges', limitBody(1024), async (c) => {
  if (!(await allowed(c.env.DB, c.var.userId))) return fail(c, REFUSED, 403)
  const report = parseNudge(await readJson(c))
  if (!report) return fail(c, 'invalid request', 400)
  await saveNudge(c.env.DB, c.var.userId, report)
  return c.json({ ok: true })
})

history.post('/sweeps', limitBody(256), async (c) => {
  if (!(await allowed(c.env.DB, c.var.userId))) return fail(c, REFUSED, 403)
  const { sweeps, screenWords, dwellMs } = record(await readJson(c))
  if (![sweeps, screenWords, dwellMs].every(Number.isSafeInteger)) return fail(c, 'invalid request', 400)
  log('sweep', { sweeps, reading: (sweeps as number) >= 2, screenWords, dwellMs })
  return c.json({ ok: true })
})

history.delete('/', async (c) => {
  await forget(c.env.DB, c.var.userId)
  return c.json({ ok: true })
})
