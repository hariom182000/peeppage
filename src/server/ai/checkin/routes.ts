import { Hono } from 'hono'
import type { CheckinAnswerResponse, QuestionResponse } from '../../../shared/types.ts'
import type { AppEnv } from '../../env.ts'
import { fail, limitBody, readJson } from '../../http.ts'
import { spend } from '../budget.ts'
import { MAX_JSON_BYTES, parseContext } from '../context.ts'
import { record } from '../record.ts'
import { UpstreamError } from '../sarvam/client.ts'
import { speak, transcribe } from '../sarvam/speech.ts'
import { AUDIO_TYPES, MAX_AUDIO_BYTES, parseAnswer } from './answer-input.ts'
import { respondToAnswer } from './feedback.ts'
import { ttsLanguage } from './language.ts'
import { draftQuestion } from './question.ts'

const UNHEARD = "I couldn't hear that. No worries, carry on reading."
const FALLBACK_FEEDBACK = 'Thanks for sharing that. Carry on when you are ready.'

export const checkin = new Hono<AppEnv>()

checkin.post('/question', limitBody(MAX_JSON_BYTES), async (c) => {
  const body = await readJson(c)
  const context = parseContext(body)
  if (!context) return fail(c, 'invalid request', 400)
  if (!(await spend(c.env.DB, c.var.userId, 'text'))) return fail(c, 'You have reached the AI limit for now.', 429)
  const key = c.env.SARVAM_API_KEY
  const question = await draftQuestion(key, context)
  // Voice is optional: the client can show the question as text.
  const wanted = record(body).voice !== false && (await spend(c.env.DB, c.var.userId, 'voice'))
  const audioBase64 = wanted ? await speak(key, question, ttsLanguage(question)).catch(() => null) : null
  return c.json<QuestionResponse>({ question, audioBase64, audioMime: 'audio/mpeg' })
})

checkin.post('/answer', limitBody(MAX_AUDIO_BYTES + MAX_JSON_BYTES), async (c) => {
  const answer = parseAnswer(await c.req.parseBody().catch(() => ({})))
  if (!answer) return fail(c, 'invalid request', 400)
  const { audio, meta } = answer
  if (audio.size > MAX_AUDIO_BYTES) return fail(c, 'recording too large', 413)
  // Drop parameters such as ";codecs=opus".
  const type = audio.type.split(';')[0].trim().toLowerCase()
  const extension = AUDIO_TYPES[type]
  if (!extension) return fail(c, 'unsupported audio format', 415)

  if (!(await spend(c.env.DB, c.var.userId, 'listen'))) {
    return fail(c, "You have used today's voice answers.", 429)
  }
  const key = c.env.SARVAM_API_KEY
  let transcript: string
  try {
    const clip = new Blob([await audio.arrayBuffer()], { type })
    transcript = await transcribe(key, clip, `answer.${extension}`)
  } catch (e) {
    // The speech endpoint rejects clips over 30 s and unreadable audio with a 4xx.
    if (e instanceof UpstreamError && (e.status === 400 || e.status === 422)) {
      return fail(c, 'could not read the recording; keep it under 30 seconds', 400)
    }
    throw e
  }
  const feedback = transcript && (await spend(c.env.DB, c.var.userId, 'text'))
    ? await respondToAnswer(key, meta, transcript).catch(() => FALLBACK_FEEDBACK)
    : transcript ? FALLBACK_FEEDBACK : UNHEARD
  return c.json<CheckinAnswerResponse>({ transcript, feedback })
})
