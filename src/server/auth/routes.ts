import { Hono } from 'hono'
import type { User } from '../../shared/types.ts'
import { ensureSchema } from '../db/schema.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { MAX_EMAIL, MAX_PASSWORD, readCredentials, signupError } from './credentials.ts'
import { DUMMY_HASH, hashPassword, verifyPassword } from './password.ts'
import { readProfile } from './profile.ts'
import { requireUser } from './require-user.ts'
import { endSession, startSession } from './session.ts'
import { findLogin, findUser, insertUser } from './users.ts'

const MISSING = 'email and password are required'
const WRONG = 'wrong email or password'

export const auth = new Hono<AppEnv>()

auth.use(limitBody(4096))

auth.post('/signup', async (c) => {
  const credentials = await readCredentials(c)
  if (!credentials) return fail(c, MISSING, 400)
  const invalid = signupError(credentials)
  if (invalid) return fail(c, invalid, 400)
  const profile = await readProfile(c)
  if (typeof profile === 'string') return fail(c, profile, 400)

  const body = (await readJson(c)) as { agreed?: unknown } | null
  if (body?.agreed !== true) return fail(c, 'please accept the privacy policy', 400)

  const { email, password, remember } = credentials
  await ensureSchema(c.env.DB)
  const user: User = { id: crypto.randomUUID(), email, name: profile.name }
  const created = await insertUser(c.env.DB, user, await hashPassword(password), profile)
  if (!created) return fail(c, 'could not create an account with that email', 409)
  await startSession(c, user.id, remember)
  return c.json({ user }, 201)
})

auth.post('/login', async (c) => {
  const credentials = await readCredentials(c)
  if (!credentials) return fail(c, MISSING, 400)
  const { email, password, remember } = credentials
  if (email.length > MAX_EMAIL || password.length > MAX_PASSWORD) return fail(c, WRONG, 401)

  await ensureSchema(c.env.DB)
  const row = await findLogin(c.env.DB, email)
  const matches = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH)
  if (!row || !matches) return fail(c, WRONG, 401)
  await startSession(c, row.id, remember)
  return c.json({ user: (await findUser(c.env.DB, row.id)) ?? ({ id: row.id, email } satisfies User) })
})

auth.post('/logout', async (c) => {
  await endSession(c)
  return c.json({ ok: true })
})

auth.get('/me', requireUser, async (c) => {
  const user = await findUser(c.env.DB, c.var.userId)
  return user ? c.json({ user }) : fail(c, 'unauthorized', 401)
})
