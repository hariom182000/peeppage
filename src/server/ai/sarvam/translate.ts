import { record } from '../record.ts'
import { call, UpstreamError } from './client.ts'

const MAX_CHARS = 2_000 // the model's limit per request

export async function translate(key: string, english: string, language: string): Promise<string> {
  const body = {
    input: english.slice(0, MAX_CHARS),
    source_language_code: 'en-IN',
    target_language_code: language,
    model: 'sarvam-translate:v1',
  }
  const { translated_text: text } = record(await call('/translate', key, body, 20_000))
  if (typeof text !== 'string' || !text.trim()) throw new UpstreamError(200)
  return text.trim()
}
