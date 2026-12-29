import { record } from '../record.ts'
import { call, UpstreamError } from './client.ts'

type ChatOptions = {
  model: 'sarvam-105b' | 'sarvam-105b-conversations'
  system: string
  user: string
  maxTokens: number
  temperature: number
  reasoningEffort?: 'low'
  frequencyPenalty?: number
  schema?: { name: string; schema: object }
}

export async function chat(key: string, o: ChatOptions): Promise<string> {
  const body = {
    model: o.model,
    messages: [
      { role: 'system', content: o.system },
      { role: 'user', content: o.user },
    ],
    max_tokens: o.maxTokens,
    temperature: o.temperature,
    ...(o.reasoningEffort && { reasoning_effort: o.reasoningEffort }),
    ...(o.frequencyPenalty && { frequency_penalty: o.frequencyPenalty }),
    ...(o.schema && { response_format: { type: 'json_schema', json_schema: { ...o.schema, strict: true } } }),
  }
  const { choices } = record(await call('/v2/chat/completions', key, body, 30_000))
  const choice = record(Array.isArray(choices) ? choices[0] : null)
  const { content } = record(choice.message)
  // 'length' means a cut-off answer (or reasoning ate the whole budget).
  if (choice.finish_reason === 'length' || typeof content !== 'string' || !content.trim()) {
    console.error('sarvam chat returned no usable content')
    throw new UpstreamError(200)
  }
  return content.trim()
}
