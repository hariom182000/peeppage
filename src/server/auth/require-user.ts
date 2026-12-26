import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../env.ts'
import { fail } from '../http.ts'
import { findSessionUserId } from './session.ts'

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  const userId = await findSessionUserId(c)
  if (!userId) return fail(c, 'unauthorized', 401)
  c.set('userId', userId)
  await next()
})
