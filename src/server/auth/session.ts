import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { ensureSchema } from '../db/schema.ts'
import type { AppEnv } from '../env.ts'
import { randomHex, toHex } from './hex.ts'

const COOKIE = 'session'
const SESSION_SECONDS = 30 * 24 * 60 * 60
const SHORT_SESSION_SECONDS = 24 * 60 * 60

// Only the hash is stored, so a leaked database cannot be used to sign in.
const hashToken = async (token: string) =>
  toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))

const cookieOptions = (c: Context) =>
  ({ path: '/', httpOnly: true, sameSite: 'Lax', secure: new URL(c.req.url).protocol === 'https:' }) as const

export async function startSession(c: Context<AppEnv>, userId: string, remember = true) {
  const { DB } = c.env
  const seconds = remember ? SESSION_SECONDS : SHORT_SESSION_SECONDS
  const token = randomHex(32)
  const now = Date.now()
  const previous = getCookie(c, COOKIE)
  await DB.batch([
    DB.prepare('DELETE FROM sessions WHERE expires_at <= ? OR token_hash = ?')
      .bind(now, previous ? await hashToken(previous) : ''),
    DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .bind(await hashToken(token), userId, now + seconds * 1000),
  ])
  setCookie(c, COOKIE, token, { ...cookieOptions(c), maxAge: remember ? seconds : undefined })
}

export async function findSessionUserId(c: Context<AppEnv>) {
  const token = getCookie(c, COOKIE)
  if (!token) return null
  await ensureSchema(c.env.DB)
  const session = await c.env.DB
    .prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?')
    .bind(await hashToken(token), Date.now())
    .first<{ user_id: string }>()
  return session?.user_id ?? null
}

export async function endSession(c: Context<AppEnv>) {
  const token = getCookie(c, COOKIE)
  if (token) {
    await ensureSchema(c.env.DB)
    await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await hashToken(token)).run()
  }
  deleteCookie(c, COOKIE, cookieOptions(c))
}
