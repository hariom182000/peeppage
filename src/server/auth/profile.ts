import type { Context } from 'hono'
import type { Profile } from '../../shared/types.ts'
import { readJson } from '../http.ts'

const MAX_NAME = 80
const MIN_AGE = 18
const MAX_AGE = 120

/** Returns the cleaned profile, or the reason it cannot be accepted. */
export async function readProfile(c: Context): Promise<Profile | string> {
  const body = (await readJson(c)) as Partial<Profile> | null
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const phone = typeof body?.phone === 'string' ? body.phone.replace(/[\s()-]/g, '') : ''
  const age = body?.age
  if (!name || name.length > MAX_NAME) return 'enter your name'
  if (!/^\+?\d{7,15}$/.test(phone)) return 'enter a valid phone number'
  if (typeof age !== 'number' || !Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE) {
    return `age must be between ${MIN_AGE} and ${MAX_AGE}`
  }
  return { name, phone, age }
}
