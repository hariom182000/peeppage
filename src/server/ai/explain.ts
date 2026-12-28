// Explains a word or passage simply, then puts it in the reader's language.
import type { ExplainRequest } from '../../shared/types.ts'
import { isLanguage, SPOKEN } from '../../shared/languages.ts'
import { parseContext } from './context.ts'
import { fence } from './prompt/fence.ts'
import { passages } from './prompt/passages.ts'
import { record } from './record.ts'
import { chat } from './sarvam/chat.ts'
import { speak } from './sarvam/speech.ts'
import { translate } from './sarvam/translate.ts'

const CONTEXT_CHARS = 8_000

export function parseExplain(body: unknown): ExplainRequest | null {
  const context = parseContext(body)
  const { selection, language } = record(body)
  if (!context || !isLanguage(language) || (selection !== undefined && typeof selection !== 'string')) return null
  return { ...context, language, selection: selection?.slice(0, 500) }
}

export async function explain(key: string, request: ExplainRequest) {
  const f = fence()
  const target = request.selection
    ? `Explain this, as used in the current paragraph:\n${f.wrap('reader-selection', request.selection)}`
    : 'Explain the current paragraph.'
  const english = await chat(key, {
    model: 'sarvam-105b-conversations',
    maxTokens: 220, // translating and speaking are billed by the character
    temperature: 0.3,
    system: `You explain a passage to a reader in short, plain English sentences, under 120 words, no lists or \
markdown. Use only the supplied text. No predictions or spoilers about what comes later.
${f.rule}`,
    user: `${passages(f, request, CONTEXT_CHARS)}\n\n${target}`,
  })
  const { language } = request
  const text = language === 'en-IN' ? english : await translate(key, english, language)
  // Voice is optional: the text still arrives if speech fails.
  const audioBase64 = SPOKEN.includes(language) ? await speak(key, text, language).catch(() => null) : null
  return { text, audioBase64 }
}
