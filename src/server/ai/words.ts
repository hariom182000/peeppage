// The hard words on a page, so their meaning can sit right where the reader meets them.
import type { DifficultyRequest, Word } from '../../shared/types.ts'
import { log } from '../log.ts'
import { fence } from './prompt/fence.ts'
import { contains } from './prompt/pages.ts'
import { record } from './record.ts'
import { chat } from './sarvam/chat.ts'

const MAX_WORDS = 8
const string = { type: 'string' }
const item = { type: 'object', properties: { term: string, meaning: string }, required: ['term', 'meaning'], additionalProperties: false }
const SCHEMA = {
  name: 'hard_words',
  schema: { type: 'object', properties: { words: { type: 'array', items: item } }, required: ['words'], additionalProperties: false },
}

export async function hardWords(key: string, { paragraphs }: DifficultyRequest): Promise<Word[]> {
  const f = fence()
  const text = paragraphs.join('\n\n')
  const raw = await chat(key, {
    model: 'sarvam-105b',
    reasoningEffort: 'low',
    maxTokens: 2_000, // includes reasoning tokens
    temperature: 0.2,
    schema: SCHEMA,
    system: `The reader is learning from this page and English may be their second language. List the words \
and short phrases they are likely to stumble on: technical terms, abbreviations, and less common English words. \
Give ${MAX_WORDS} or fewer, hardest first. A page with any such vocabulary must have entries; return an empty \
list only for a page written entirely in everyday words. Copy each term exactly from the text and give its \
meaning as used here in under 15 plain words.
${f.rule}`,
    user: f.wrap('page', text),
  })
  let found: unknown[] = []
  try {
    const { words } = record(JSON.parse(raw))
    if (Array.isArray(words)) found = words
  } catch {
    // an unreadable reply means no underlines, nothing worse
  }
  const words = found
    .map((w) => ({ term: String(record(w).term ?? '').trim().slice(0, 60), meaning: String(record(w).meaning ?? '').trim().slice(0, 160) }))
    .filter((w) => w.term.length > 2 && w.meaning && contains(text, w.term))
    .slice(0, MAX_WORDS)
  log('words', { found: words.length })
  return words
}
