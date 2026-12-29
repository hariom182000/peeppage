// POST /api/ai/ask (a question in text) and /api/ai/ask/hear (the same question, spoken).
import { Hono } from 'hono'
import { SPOKEN } from '../../shared/languages.ts'
import type { AskResponse, HearResponse } from '../../shared/types.ts'
import type { AppEnv } from '../env.ts'
import { fail, limitBody, readJson } from '../http.ts'
import { answer, parseAsk } from './ask.ts'
import { spend } from './budget.ts'
import { AUDIO_TYPES, MAX_AUDIO_BYTES } from './checkin/answer-input.ts'
import { MAX_JSON_BYTES } from './context.ts'
import { speak, transcribe } from './sarvam/speech.ts'
import { translate } from './sarvam/translate.ts'

export const askRoutes = new Hono<AppEnv>()

askRoutes.post('/', limitBody(MAX_JSON_BYTES), async (c) => {
  const request = parseAsk(await readJson(c))
  if (!request) return fail(c, 'invalid request', 400)
  const may = (kind: 'ask' | 'explain' | 'voice') => spend(c.env.DB, c.var.userId, kind)
  if (!(await may('ask'))) return fail(c, "You have used today's questions.", 429)
  const key = c.env.SARVAM_API_KEY
  const { text, quotes, refused } = await answer(key, request)
  // A refusal is never worth paying to translate or speak.
  if (refused) return c.json<AskResponse>({ answer: text, quotes, language: 'en-IN', audioBase64: null, refused })

  // Another language costs far more; when that allowance is gone the English answer still arrives.
  const wanted = Boolean(request.language && request.language !== 'en-IN') && (await may('explain'))
  // If translating fails the answer still arrives, in English.
  const inTheirs = wanted ? await translate(key, text, request.language!).catch(() => null) : null
  const translated = inTheirs !== null
  const language = translated ? request.language! : 'en-IN'
  const reply = inTheirs ?? text
  const speakIt = request.voice && SPOKEN.includes(language) && (translated || (await may('voice')))
  const audioBase64 = speakIt ? await speak(key, reply, language).catch(() => null) : null
  return c.json<AskResponse>({ answer: reply, quotes, language, audioBase64 })
})

askRoutes.post('/hear', limitBody(MAX_AUDIO_BYTES + MAX_JSON_BYTES), async (c) => {
  const { audio } = await c.req.parseBody().catch(() => ({ audio: null }))
  if (!(audio instanceof File) || !audio.size || audio.size > MAX_AUDIO_BYTES) return fail(c, 'invalid request', 400)
  const type = audio.type.split(';')[0]!.trim().toLowerCase()
  const extension = AUDIO_TYPES[type]
  if (!extension) return fail(c, 'unsupported audio format', 415)
  if (!(await spend(c.env.DB, c.var.userId, 'listen'))) return fail(c, "You have used today's voice questions.", 429)
  const clip = new Blob([await audio.arrayBuffer()], { type })
  return c.json<HearResponse>({ transcript: await transcribe(c.env.SARVAM_API_KEY, clip, `question.${extension}`) })
})
