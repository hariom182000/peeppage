import type { Account, Profile } from '../../shared/types.ts'

export async function findAccount(db: Env['DB'], userId: string): Promise<Account | null> {
  const row = await db
    .prepare(
      `SELECT users.email, users.created_at AS memberSince, profiles.name, profiles.phone, profiles.age
       FROM users LEFT JOIN profiles ON profiles.user_id = users.id WHERE users.id = ?`,
    )
    .bind(userId)
    .first<{ email: string; memberSince: number; name: string | null; phone: string; age: number }>()
  if (!row) return null
  const { email, memberSince, name, phone, age } = row
  return { email, memberSince, profile: name === null ? null : { name, phone, age } }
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

export const findPasswordHash = (db: Env['DB'], userId: string) =>
  db.prepare('SELECT password_hash FROM users WHERE id = ?').bind(userId).first<string>('password_hash')

/** Removes everything the server holds about this reader, in one transaction. */
export const deleteAccount = (db: Env['DB'], userId: string) =>
  db.batch(
    [
      'DELETE FROM stories WHERE user_id = ?',
      'DELETE FROM books WHERE user_id = ?',
      'DELETE FROM sessions WHERE user_id = ?',
      'DELETE FROM profiles WHERE user_id = ?',
      'DELETE FROM users WHERE id = ?',
    ].map((sql) => db.prepare(sql).bind(userId)),
  )
