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
  // Its own table, so adding it needs no migration of existing profiles.
  `CREATE TABLE IF NOT EXISTS preferences (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    language TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS consents (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    camera INTEGER NOT NULL,
    history INTEGER NOT NULL,
    agreed_at INTEGER NOT NULL
  )`,
  // AI calls counted per reader and for everyone together, to cap what the Sarvam key can spend.
  `CREATE TABLE IF NOT EXISTS ai_usage (
    scope TEXT NOT NULL,
    period TEXT NOT NULL,
    calls INTEGER NOT NULL,
    PRIMARY KEY (scope, period)
  )`,
  // Reading history: numbers only, never book text or images.
  `CREATE TABLE IF NOT EXISTS reading_sessions (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doc_id TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    source TEXT NOT NULL,
    active_ms INTEGER NOT NULL,
    yawns INTEGER NOT NULL,
    eyes_closed INTEGER NOT NULL,
    looked_away INTEGER NOT NULL,
    PRIMARY KEY (user_id, id)
  )`,
  `CREATE TABLE IF NOT EXISTS paragraph_reads (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL,
    doc_id TEXT NOT NULL,
    page INTEGER NOT NULL,
    block INTEGER NOT NULL,
    words INTEGER NOT NULL,
    ms INTEGER NOT NULL,
    rereads INTEGER NOT NULL,
    PRIMARY KEY (user_id, session_id, page, block)
  )`,
  `CREATE INDEX IF NOT EXISTS paragraph_reads_book ON paragraph_reads(user_id, doc_id)`,
  `CREATE TABLE IF NOT EXISTS nudges (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL,
    doc_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    response TEXT NOT NULL,
    at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS nudges_book ON nudges(user_id, doc_id, kind, at)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at)`,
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
  // What a reader saved on a paragraph. 'ask': asked is the question, body the answer. Room for 'note'.
  `CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doc_id TEXT NOT NULL,
    page INTEGER NOT NULL,
    box TEXT NOT NULL,
    kind TEXT NOT NULL,
    asked TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS marks_book ON marks(user_id, doc_id)`,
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
  `CREATE INDEX IF NOT EXISTS stories_shown ON stories(status, created_at)`,
  `CREATE INDEX IF NOT EXISTS stories_owner ON stories(user_id, created_at)`,
]

const ready = new WeakSet<Env['DB']>()

export async function ensureSchema(db: Env['DB']) {
  if (ready.has(db)) return
  await db.batch(statements.map((sql) => db.prepare(sql)))
  ready.add(db)
}
