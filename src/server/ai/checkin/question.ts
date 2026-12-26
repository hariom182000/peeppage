import type { ReadingContext } from '../../../shared/types.ts'
import { fence } from '../prompt/fence.ts'
import { passages } from '../prompt/passages.ts'
import { chat } from '../sarvam/chat.ts'
import { UpstreamError } from '../sarvam/client.ts'

// sarvam-105b-conversations has a 32K-token window and Indic text can approach a token per character.
export const CHECKIN_CHARS = 20_000
const MAX_SPOKEN = 400

export async function draftQuestion(key: string, context: ReadingContext): Promise<string> {
  const f = fence()
  const raw = await chat(key, {
    model: 'sarvam-105b-conversations',
    maxTokens: 200,
    temperature: 0.5,
    system: `You are a gentle reading companion. Ask the reader ONE short spoken question (at most 25 words) \
about the current paragraph, to help them re-engage.
Use only the supplied text. Do not use outside knowledge of the book, and never hint at what happens later. \
Do not summarise.
Write in the language of the paragraph. Reply with the question only: no preamble, quotes, markdown or emoji.
${f.rule}`,
    user: `The reader is on page ${context.page}.\n\n${passages(f, context, CHECKIN_CHARS)}`,
  })
  const question = raw.replace(/^["'“”\s]+|["'“”\s]+$/g, '')
  if (!question || question.length > MAX_SPOKEN) throw new UpstreamError(200)
  return question
}
