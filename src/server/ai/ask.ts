// Answers the reader's own question from what they have read, and names the words it rests on.
import type { AskRequest, AskTurn } from '../../shared/types.ts'
import { isLanguage } from '../../shared/languages.ts'
import { parseContext } from './context.ts'
import { askPrompt } from './prompt/ask.ts'
import { fence } from './prompt/fence.ts'
import { contains } from './prompt/pages.ts'
import { passages } from './prompt/passages.ts'
import { log } from '../log.ts'
import { refusal, REFUSALS, type Refusal } from '../../shared/guard.ts'
import { record } from './record.ts'
import { chat } from './sarvam/chat.ts'
import { UpstreamError } from './sarvam/client.ts'

const CONTEXT_CHARS = 16_000
const TURNS = 4 // how much of the conversation is remembered

const turns = (v: unknown): AskTurn[] =>
  (Array.isArray(v) ? v : []).slice(-TURNS).map((t) => ({
    question: String(record(t).question ?? '').slice(0, 300),
    answer: String(record(t).answer ?? '').slice(0, 1_600),
  }))
const SCHEMA = {
  name: 'answer',
  schema: {
    type: 'object',
    properties: {
      scope: { type: 'string', enum: ['reading', 'later', 'summary', 'unrelated'] },
      answer: { type: 'string' },
      quotes: { type: 'array', items: { type: 'string' } },
    },
    required: ['scope', 'answer', 'quotes'],
    additionalProperties: false,
  },
}

export function parseAsk(body: unknown): AskRequest | null {
  const context = parseContext(body)
  const { question, history, deeper, language, voice } = record(body)
  if (!context || typeof question !== 'string' || !question.trim()) return null
  if (language !== undefined && !isLanguage(language)) return null
  return {
    ...context,
    question: question.trim().slice(0, 300),
    history: turns(history),
    deeper: deeper === true,
    language: language as string | undefined,
    voice: voice === true,
  }
}

function refused(why: Refusal) {
  log('ask', { refused: why })
  return { text: REFUSALS[why], quotes: [] as string[], refused: true }
}

export async function answer(key: string, request: AskRequest) {
  const obvious = refusal(request.question)
  if (obvious) return refused(obvious)
  const f = fence()
  const reply = await chat(key, {
    model: 'sarvam-105b',
    reasoningEffort: 'low',
    maxTokens: request.deeper ? 1_800 : 1_100, // room to think; a model that rambles is cut off
    temperature: 0.3,
    schema: SCHEMA,
    system: askPrompt(f.rule, request.deeper === true),
    user: [
      passages(f, request, CONTEXT_CHARS),
      f.wrap('earlier-questions', request.history!.map((t) => `Reader: ${t.question}\nYou: ${t.answer}`).join('\n')),
      f.wrap('reader-question', request.question),
    ].join('\n\n'),
  }).then(
    (raw) => record(JSON.parse(raw)),
  ).catch((error) => {
    // Cut off or not JSON. A busy or broken service is still reported as that.
    if (error instanceof SyntaxError || (error instanceof UpstreamError && error.status === 200)) return null
    throw error
  })
  if (!reply) return refused('unclear')
  if (reply.scope === 'later' || reply.scope === 'summary' || reply.scope === 'unrelated') return refused(reply.scope)
  const text = typeof reply.answer === 'string' ? reply.answer.trim().slice(0, 1_600) : ''
  if (!text) return refused('unclear')
  const read = `${request.priorText}\n${request.activeBlock}`
  const quotes = (Array.isArray(reply.quotes) ? reply.quotes : [])
    .filter((q): q is string => typeof q === 'string' && q.trim().length > 7 && contains(read, q))
    .slice(0, 2)
  return { text, quotes, refused: false }
}
