// Answers the reader's own question from what they have read, and names the words it rests on.
import type { AskRequest } from '../../shared/types.ts'
import { isLanguage } from '../../shared/languages.ts'
import { parseContext } from './context.ts'
import { fence } from './prompt/fence.ts'
import { contains } from './prompt/pages.ts'
import { passages } from './prompt/passages.ts'
import { record } from './record.ts'
import { chat } from './sarvam/chat.ts'
import { UpstreamError } from './sarvam/client.ts'

const CONTEXT_CHARS = 8_000
const SCHEMA = {
  name: 'answer',
  schema: {
    type: 'object',
    properties: { answer: { type: 'string' }, quotes: { type: 'array', items: { type: 'string' } } },
    required: ['answer', 'quotes'],
    additionalProperties: false,
  },
}

export function parseAsk(body: unknown): AskRequest | null {
  const context = parseContext(body)
  const { question, language, voice } = record(body)
  if (!context || typeof question !== 'string' || !question.trim()) return null
  if (language !== undefined && !isLanguage(language)) return null
  return { ...context, question: question.trim().slice(0, 300), language: language as string | undefined, voice: voice === true }
}

export async function answer(key: string, request: AskRequest) {
  const f = fence()
  const raw = await chat(key, {
    model: 'sarvam-105b',
    reasoningEffort: 'low',
    maxTokens: 2_000,
    temperature: 0.3,
    schema: SCHEMA,
    system: `You help someone read a book themselves. Answer their question in at most 60 plain English words, \
starting from the supplied text. Explain the obstacle; do not repeat or summarise the passage, or replace reading it. \
If the text does not explain a concept or word, explain it from general knowledge and begin that part with \
"In general,". Never say what happens later in this book, or anything about its people or plot that is not in \
the supplied text.
quotes: up to 2 short phrases copied exactly from the text that your answer rests on.
${f.rule}`,
    user: `${passages(f, request, CONTEXT_CHARS)}\n\n${f.wrap('reader-question', request.question)}`,
  })
  let reply: Record<string, unknown>
  try {
    reply = record(JSON.parse(raw))
  } catch {
    throw new UpstreamError(200)
  }
  const text = typeof reply.answer === 'string' ? reply.answer.trim().slice(0, 700) : ''
  if (!text) throw new UpstreamError(200)
  const read = `${request.priorText}\n${request.activeBlock}`
  const quotes = (Array.isArray(reply.quotes) ? reply.quotes : [])
    .filter((q): q is string => typeof q === 'string' && q.trim().length > 7 && contains(read, q))
    .slice(0, 2)
  return { text, quotes }
}
