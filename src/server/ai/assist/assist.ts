import type { AssistRequest, AssistResponse } from '../../../shared/types.ts'
import { fence } from '../prompt/fence.ts'
import { passages } from '../prompt/passages.ts'
import { chat } from '../sarvam/chat.ts'
import { parseAssist } from './parse.ts'
import { ASSIST_SCHEMA } from './schema.ts'

const ASSIST_CHARS = 60_000 // sarvam-105b has a 128K-token window

export async function assist(key: string, request: AssistRequest): Promise<AssistResponse> {
  const f = fence()
  const selection = request.selection ? `\n\n${f.wrap('reader-selection', request.selection)}` : ''
  const raw = await chat(key, {
    model: 'sarvam-105b',
    reasoningEffort: 'low',
    maxTokens: 4_000, // includes reasoning tokens
    temperature: 0.2,
    schema: ASSIST_SCHEMA,
    system: `You help a reader understand the paragraph they are on. Reply as JSON.
definitions: up to 5 hard words or phrases, each copied exactly from the current paragraph or the reader's \
selection, with its meaning as used here. If there is a selection, define it first.
connections: up to 3 links between the current paragraph and something earlier \
in the supplied text. For each, "quote" is a short phrase (at least 3 words) copied exactly \
from that earlier passage, "page" is its page \
number, and "text" explains the link in one sentence. Pages are marked "[Page N]" when known.
Rules: use only the supplied text. No summaries. No predictions, spoilers or outside knowledge \
about how the book or its people continue. Return empty lists rather than guessing. \
Write in the language of the paragraph.
${f.rule}`,
    user: `The reader is on page ${request.page}.

${passages(f, request, ASSIST_CHARS)}${selection}`,
  })
  return parseAssist(raw, request)
}
