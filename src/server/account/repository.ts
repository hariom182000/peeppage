import type { Account, Consent, Profile } from '../../shared/types.ts'

export async function findAccount(db: Env['DB'], userId: string): Promise<Account | null> {
  const row = await db
    .prepare(
      `SELECT users.email, users.created_at AS memberSince, profiles.name, profiles.phone, profiles.age, preferences.language
       FROM users LEFT JOIN profiles ON profiles.user_id = users.id
       LEFT JOIN preferences ON preferences.user_id = users.id WHERE users.id = ?`,
    )
    .bind(userId)
    .first<{ email: string; memberSince: number; name: string | null; phone: string; age: number; language: string | null }>()
  if (!row) return null
  const { email, memberSince, name, phone, age, language } = row
  return { email, memberSince, language: language ?? '', profile: name === null ? null : { name, phone, age } }
}

/** Accounts made before signup asked for a profile get one on first save. */
export const saveProfile = (db: Env['DB'], userId: string, p: Profile) =>
  db
    .prepare(
      `INSERT INTO profiles (user_id, name, phone, age) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET name = excluded.name, phone = excluded.phone, age = excluded.age`,
    )
    .bind(userId, p.name, p.phone, p.age)
    .run()

export const saveLanguage = (db: Env['DB'], userId: string, language: string) =>
  db
    .prepare(
      `INSERT INTO preferences (user_id, language) VALUES (?, ?)
       ON CONFLICT (user_id) DO UPDATE SET language = excluded.language`,
    )
    .bind(userId, language)
    .run()

export async function findConsent(db: Env['DB'], userId: string): Promise<Consent> {
  const row = await db
    .prepare('SELECT camera, history FROM consents WHERE user_id = ?')
    .bind(userId)
    .first<{ camera: number; history: number }>()
  return { asked: row !== null, camera: row?.camera === 1, history: row?.history === 1 }
}

export const saveConsent = (db: Env['DB'], userId: string, camera: boolean, history: boolean) =>
  db
    .prepare(
      `INSERT INTO consents (user_id, camera, history, agreed_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET camera = excluded.camera, history = excluded.history,
       agreed_at = excluded.agreed_at`,
    )
    .bind(userId, Number(camera), Number(history), Date.now())
    .run()

export const findPasswordHash = (db: Env['DB'], userId: string) =>
  db.prepare('SELECT password_hash FROM users WHERE id = ?').bind(userId).first<string>('password_hash')

/** Removes everything the server holds about this reader, in one transaction. */
export const deleteAccount = (db: Env['DB'], userId: string) =>
  db.batch(
    [
      'DELETE FROM stories WHERE user_id = ?',
      'DELETE FROM books WHERE user_id = ?',
      'DELETE FROM marks WHERE user_id = ?',
      'DELETE FROM sessions WHERE user_id = ?',
      'DELETE FROM profiles WHERE user_id = ?',
      'DELETE FROM preferences WHERE user_id = ?',
      'DELETE FROM consents WHERE user_id = ?',
      'DELETE FROM reading_sessions WHERE user_id = ?',
      'DELETE FROM paragraph_reads WHERE user_id = ?',
      'DELETE FROM nudges WHERE user_id = ?',
      'DELETE FROM users WHERE id = ?',
    ].map((sql) => db.prepare(sql).bind(userId)),
  )
