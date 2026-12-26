import type { Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { ApiError } from '../shared/types.ts'

export const fail = (c: Context, error: string, status: ContentfulStatusCode) =>
  c.json<ApiError>({ error }, status)

export const limitBody = (maxSize: number) =>
  bodyLimit({ maxSize, onError: (c) => fail(c, 'request too large', 413) })

export const readJson = (c: Context): Promise<unknown> => c.req.json().catch(() => null)
