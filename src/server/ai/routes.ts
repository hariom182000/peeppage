import { Hono } from 'hono'
import type { AssistResponse, DifficultyResponse, ExplainResponse, WordsResponse } from '../../shared/types.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { askRoutes } from './ask-routes.ts'
import { assist } from './assist/assist.ts'
import { spend } from './budget.ts'
import { parseAssistRequest } from './assist/input.ts'
import { checkin } from './checkin/routes.ts'
import { MAX_JSON_BYTES } from './context.ts'
import { parseDifficulty, rate } from './difficulty.ts'
import { explain, parseExplain } from './explain.ts'
import { UpstreamError } from './sarvam/client.ts'
import { hardWords } from './words.ts'

export const ai = new Hono<AppEnv>()

ai.use('*', async (c, next) => {
  if (!c.env.SARVAM_API_KEY) return fail(c, 'AI is not configured: SARVAM_API_KEY is missing', 503)
  await next()
})

const LIMIT_REACHED = 'You have reached the AI limit for now. Reading works as usual.'

ai.post('/difficulty', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseDifficulty(await readJson(c))
  if (!request) return fail(c, 'invalid request', 400)
  if (!(await spend(c.env.DB, c.var.userId, 'decision'))) return fail(c, LIMIT_REACHED, 429)
  return c.json<DifficultyResponse>({ hard: await rate(c.env.SARVAM_API_KEY, request) })
})

ai.post('/assist', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseAssistRequest(await readJson(c))
  if (!request) return fail(c, 'invalid request', 400)
  if (!(await spend(c.env.DB, c.var.userId, 'text'))) return fail(c, LIMIT_REACHED, 429)
  return c.json<AssistResponse>(await assist(c.env.SARVAM_API_KEY, request))
})

ai.post('/explain', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseExplain(await readJson(c))
  if (!request) return fail(c, 'invalid request', 400)
  if (!(await spend(c.env.DB, c.var.userId, 'explain'))) return fail(c, LIMIT_REACHED, 429)
  return c.json<ExplainResponse>(await explain(c.env.SARVAM_API_KEY, request))
})

ai.post('/words', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseDifficulty(await readJson(c)) // the same shape: a page's paragraphs
  if (!request) return fail(c, 'invalid request', 400)
  if (!(await spend(c.env.DB, c.var.userId, 'words'))) return fail(c, LIMIT_REACHED, 429)
  return c.json<WordsResponse>({ words: await hardWords(c.env.SARVAM_API_KEY, request) })
})

ai.route('/ask', askRoutes)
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
