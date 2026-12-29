// Everything worth knowing about a page before it is read, asked for in one call: its hard words,
// questions a reader might put to it, and one to check the idea landed.
// To want something more: add it to the schema, the prompt and `tidy`.
import type { DifficultyRequest, PageNotes } from '../../shared/types.ts'
import { refusal } from '../../shared/guard.ts'
import { log } from '../log.ts'
import { fence } from './prompt/fence.ts'
import { contains } from './prompt/pages.ts'
import { record } from './record.ts'
import { chat } from './sarvam/chat.ts'

const MAX_WORDS = 8
const MAX_QUESTIONS = 6

const string = { type: 'string' }
const object = (properties: Record<string, object>) =>
  ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })
// Capped, or the model sometimes lists on until its budget is gone and nothing usable comes back.
const list = (items: object, minItems: number, maxItems: number) => ({ type: 'array', items, minItems, maxItems })
const SCHEMA = {
  name: 'page_notes',
  schema: object({
    words: list(object({ term: string, meaning: string }), 3, MAX_WORDS),
    questions: list(object({ paragraph: { type: 'integer' }, text: string }), 2, MAX_QUESTIONS),
    recall: string,
  }),
}

// Asking it to pick, with a minimum, matters: invited to return nothing, it did so for half of all pages.
const PROMPT = `You prepare notes on a page for a reader learning this subject, with English as a second language.
words: the ${MAX_WORDS} words or short phrases they are most likely to stumble on. Always pick at least 3. Copy each term \
exactly from the text and give its meaning as used here in under 15 plain words.
questions: at most ${MAX_QUESTIONS} short questions, under 12 words each, that a curious reader might ask about one \
paragraph and that the text up to that paragraph helps answer. Write them in your own words, ending with "?". Give the paragraph's number. Never ask what happens next.
recall: one question, under 25 words, asking the reader to explain the page's main idea in their own words. Name \
the particular thing this page is about, never just "the main idea of this page". Do not include the answer.`

// A long one, or one with no question mark, is usually a sentence copied off the page.
const isQuestion = (text: string) => text.endsWith('?') && text.length <= 90

const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)
const items = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

/** Keeps only what the page can back: words that are on it, questions about paragraphs it has. */
function tidy(reply: Record<string, unknown>, paragraphs: string[]): PageNotes {
  const text = paragraphs.join('\n\n')
  const words = items(reply.words)
    .map((w) => ({ term: clean(record(w).term, 60), meaning: clean(record(w).meaning, 160) }))
    .filter((w) => w.term.length > 2 && w.meaning && contains(text, w.term))
    .slice(0, MAX_WORDS)
  const questions = items(reply.questions)
    .map((q) => ({ paragraph: Number(record(q).paragraph) - 1, text: clean(record(q).text, 200).replace(/^[^\p{L}]+/u, '') }))
    .filter((q) => paragraphs[q.paragraph] !== undefined && isQuestion(q.text) && !refusal(q.text))
    .slice(0, MAX_QUESTIONS)
  return { words, questions, recall: clean(reply.recall, 200) }
}

export async function pageNotes(key: string, { paragraphs }: DifficultyRequest): Promise<PageNotes> {
  const f = fence()
  const raw = await chat(key, {
    model: 'sarvam-105b',
    reasoningEffort: 'low',
    maxTokens: 3_000, // includes reasoning tokens
    temperature: 0.2,
    frequencyPenalty: 0.4, // stops it repeating itself until the budget is gone
    schema: SCHEMA,
    system: `${PROMPT}\n${f.rule}`,
    user: f.wrap('page', paragraphs.map((p, i) => `[${i + 1}] ${p}`).join('\n\n')),
  })
  let reply: Record<string, unknown> = {}
  try {
    reply = record(JSON.parse(raw))
  } catch {
    // an unreadable reply means no notes, nothing worse
  }
  const notes = tidy(reply, paragraphs)
  log('notes', { words: notes.words.length, questions: notes.questions.length, recall: Boolean(notes.recall) })
  return notes
}
