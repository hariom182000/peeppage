import type { AssistRequest } from '../../../shared/types.ts'
import { parseContext } from '../context.ts'
import { record } from '../record.ts'

const MAX_SELECTION = 500

export function parseAssistRequest(body: unknown): AssistRequest | null {
  const context = parseContext(body)
  const { selection } = record(body)
  if (!context || (selection !== undefined && typeof selection !== 'string')) return null
  return { ...context, selection: selection?.slice(0, MAX_SELECTION) }
}
