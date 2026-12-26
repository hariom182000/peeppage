import type { CheckinAnswerMeta } from '../../../shared/types.ts'
import { fence } from '../prompt/fence.ts'
import { passages } from '../prompt/passages.ts'
import { chat } from '../sarvam/chat.ts'
import { CHECKIN_CHARS } from './question.ts'

export async function respondToAnswer(key: string, meta: CheckinAnswerMeta, transcript: string) {
  const f = fence()
  const raw = await chat(key, {
    model: 'sarvam-105b-conversations',
    maxTokens: 250,
    temperature: 0.4,
    system: `You are a warm reading companion. The reader answered your check-in question aloud. \
In at most two short sentences, encourage them and gently confirm or correct their answer \
using only the supplied text.
If the text does not settle it, say so kindly. \
Never reveal or hint at anything beyond the supplied text. Do not grade, lecture or ask another question.
Reply in the reader's language, as plain text.
${f.rule}`,
    user: `The reader is on page ${meta.page}.

${passages(f, meta, CHECKIN_CHARS)}

${f.wrap('your-question', meta.question)}

${f.wrap('reader-answer', transcript.slice(0, 2_000))}`,
  })
  return raw.slice(0, 600)
}
