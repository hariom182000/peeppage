import type { OwnStory, Story, StoryInput } from '../../shared/types.ts'

const COLUMNS = 'id, display_name AS displayName, body, created_at AS createdAt'

export async function listApproved(db: Env['DB']) {
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM stories WHERE status = 'approved' ORDER BY created_at DESC LIMIT 50`)
    .all<Story>()
  return results
}

export async function listOwn(db: Env['DB'], userId: string) {
  const { results } = await db
    .prepare(`SELECT ${COLUMNS}, status FROM stories WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`)
    .bind(userId)
    .all<OwnStory>()
  return results
}

/** Null when this reader already has a story waiting for review. */
export const insertStory = (db: Env['DB'], userId: string, story: StoryInput) =>
  db
    .prepare(
      `INSERT INTO stories (id, user_id, display_name, body, consented_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING ${COLUMNS}, status`,
    )
    .bind(crypto.randomUUID(), userId, story.displayName, story.body, Date.now(), Date.now())
    .first<OwnStory>()

export const deleteOwn = (db: Env['DB'], userId: string) =>
  db.prepare('DELETE FROM stories WHERE user_id = ?').bind(userId).run()
