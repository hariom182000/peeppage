import { Hono } from 'hono'
import type { AssistResponse, GateResponse } from '../../shared/types.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { assist } from './assist/assist.ts'
import { parseAssistRequest } from './assist/input.ts'
import { checkin } from './checkin/routes.ts'
import { MAX_JSON_BYTES } from './context.ts'
import { gate } from './gate/gate.ts'
import { parseGate } from './gate/input.ts'
import { UpstreamError } from './sarvam/client.ts'

export const ai = new Hono<AppEnv>()

ai.use('*', async (c, next) => {
  if (!c.env.SARVAM_API_KEY) return fail(c, 'AI is not configured: SARVAM_API_KEY is missing', 503)
  await next()
})

ai.post('/gate', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseGate(await readJson(c))
  if (!request) return fail(c, 'invalid request', 400)
  return c.json<GateResponse>(await gate(c.env.SARVAM_API_KEY, request))
})

ai.post('/assist', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseAssistRequest(await readJson(c))
  if (!request) return fail(c, 'invalid request', 400)
  return c.json<AssistResponse>(await assist(c.env.SARVAM_API_KEY, request))
})

ai.route('/checkin', checkin)

// Never forward upstream details: they can echo book text.
ai.onError((e, c) => {
  if (e instanceof UpstreamError) {
    return e.status === 429
      ? fail(c, 'AI service is busy, try again shortly', 429)
      : fail(c, 'AI service is unavailable', 502)
  }
  console.error(`ai route failed: ${e.name}`)
  return fail(c, 'internal error', 500)
})
