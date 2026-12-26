import type { Context } from 'hono'
import type { Credentials } from '../../shared/types.ts'
import { readJson } from '../http.ts'

export const MAX_EMAIL = 254
export const MAX_PASSWORD = 128
const MIN_PASSWORD = 8

export async function readCredentials(c: Context): Promise<Required<Credentials> | null> {
  const body = (await readJson(c)) as Partial<Credentials> | null
  if (typeof body?.email !== 'string' || typeof body?.password !== 'string') return null
  const email = body.email.trim().toLowerCase()
  return { email, password: body.password, remember: body.remember !== false }
}

/** Returns why a new account cannot use these credentials, or null when they are fine. */
export function signupError({ email, password }: Credentials) {
  const shaped = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  if (email.length > MAX_EMAIL || !shaped) return 'enter a valid email address'
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
    return `password must be ${MIN_PASSWORD} to ${MAX_PASSWORD} characters`
  }
  return null
}
