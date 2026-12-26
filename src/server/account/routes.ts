// requireUser is applied to /api/account in src/index.ts and also ensures the schema exists.
import { Hono } from 'hono'
import { MAX_PASSWORD } from '../auth/credentials.ts'
import { verifyPassword } from '../auth/password.ts'
import { readProfile } from '../auth/profile.ts'
import { endSession } from '../auth/session.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { deleteAccount, findAccount, findPasswordHash, saveProfile } from './repository.ts'

export const account = new Hono<AppEnv>()

account.use(limitBody(4096))

account.get('/', async (c) => {
  const found = await findAccount(c.env.DB, c.var.userId)
  return found ? c.json(found) : fail(c, 'not found', 404)
})

account.put('/', async (c) => {
  const profile = await readProfile(c)
  if (typeof profile === 'string') return fail(c, profile, 400)
  await saveProfile(c.env.DB, c.var.userId, profile)
  return c.json(await findAccount(c.env.DB, c.var.userId))
})

account.delete('/', async (c) => {
  const body = (await readJson(c)) as { password?: unknown } | null
  const password = typeof body?.password === 'string' ? body.password : ''
  const hash = await findPasswordHash(c.env.DB, c.var.userId)
  const matches = password.length <= MAX_PASSWORD && hash && (await verifyPassword(password, hash))
  // 403, not 401: the session is fine, the password is not.
  if (!matches) return fail(c, 'that password is not right', 403)
  await deleteAccount(c.env.DB, c.var.userId)
  await endSession(c)
  return c.json({ ok: true })
})
