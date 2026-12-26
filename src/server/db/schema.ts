// D1 schema, applied by the Worker itself on first use: the same code path works locally and on a
// freshly provisioned database, with no database ID or migration step.
// Every statement must be idempotent. CREATE TABLE IF NOT EXISTS never alters an existing table,
// so changing a column after the first deploy needs a real migration.
const statements = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    age INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS books (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doc_id TEXT NOT NULL,
    file_fingerprint TEXT NOT NULL,
    title TEXT NOT NULL,
    page_count INTEGER NOT NULL,
    last_page INTEGER NOT NULL,
    scroll_ratio REAL NOT NULL,
    seconds_read INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, doc_id)
  )`,
  // status is 'pending' until someone approves it by hand (see README).
  `CREATE TABLE IF NOT EXISTS stories (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    consented_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS stories_one_pending ON stories(user_id) WHERE status = 'pending'`,
]

const ready = new WeakSet<Env['DB']>()

export async function ensureSchema(db: Env['DB']) {
  if (ready.has(db)) return
  await db.batch(statements.map((sql) => db.prepare(sql)))
  ready.add(db)
}
