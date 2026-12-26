import type { Profile, User } from '../../shared/types.ts'

/** Creates the account and its profile together. Returns false when the email is already taken. */
export async function insertUser(db: Env['DB'], { id, email }: User, passwordHash: string, p: Profile) {
  const [inserted] = await db.batch([
    db
      .prepare(
        `INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (email) DO NOTHING RETURNING id`,
      )
      .bind(id, email, passwordHash, Date.now()),
    db
      .prepare(
        `INSERT INTO profiles (user_id, name, phone, age)
         SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)`,
      )
      .bind(id, p.name, p.phone, p.age, id),
  ])
  return inserted.results.length > 0
}

export const findLogin = (db: Env['DB'], email: string) =>
  db
    .prepare('SELECT id, password_hash FROM users WHERE email = ?')
    .bind(email)
    .first<{ id: string; password_hash: string }>()

export const findUser = (db: Env['DB'], id: string) =>
  db
    .prepare(
      `SELECT users.id, users.email, profiles.name FROM users
       LEFT JOIN profiles ON profiles.user_id = users.id WHERE users.id = ?`,
    )
    .bind(id)
    .first<User>()
