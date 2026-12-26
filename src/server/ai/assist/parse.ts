// Validates model output; drops anything not grounded in the supplied text.
import type { AssistRequest, AssistResponse } from '../../../shared/types.ts'
import { contains, locate, upToPage } from '../prompt/pages.ts'
import { record } from '../record.ts'
import { UpstreamError } from '../sarvam/client.ts'

const MAX_DEFINITIONS = 5
const MAX_CONNECTIONS = 3

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, ''))
  } catch {
    throw new UpstreamError(200)
  }
}

/** Keeps definitions only for terms the reader can actually see. */
function definitionsOf(items: unknown[], visible: string): AssistResponse['definitions'] {
  return items
    .map((item) => ({ term: clip(record(item).term, 80), meaning: clip(record(item).meaning, 300) }))
    .filter(({ term, meaning }) => term && meaning && contains(visible, term))
    .slice(0, MAX_DEFINITIONS)
}

/** Keeps connections only when their quote exists on a page already read. */
function connectionsOf(items: unknown[], read: string, currentPage: number) {
  const connections: AssistResponse['connections'] = []
  for (const item of items) {
    const { quote, page: claimed, text: body } = record(item)
    const text = clip(body, 300)
    const found = typeof quote === 'string' ? locate(read, quote) : null
    if (!text || !found) continue
    const page = (found.page ?? claimed) as number
    if (!Number.isInteger(page) || page < 1 || page > currentPage) continue
    if (connections.length < MAX_CONNECTIONS) connections.push({ text, page })
  }
  return connections
}

export function parseAssist(raw: string, request: AssistRequest): AssistResponse {
  const { definitions, connections } = record(parseJson(raw))
  if (!Array.isArray(definitions) || !Array.isArray(connections)) throw new UpstreamError(200)
  const visible = `${request.activeBlock}\n${request.selection ?? ''}`
  const read = upToPage(request.priorText, request.page)
  return {
    definitions: definitionsOf(definitions, visible),
    connections: connectionsOf(connections, read, request.page),
  }
}
