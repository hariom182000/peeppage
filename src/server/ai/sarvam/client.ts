// Thin fetch client for Sarvam. Upstream error bodies are never read into
// responses or logs: they can echo the request, which contains book text.

import { log } from '../../log.ts'
import { record } from '../record.ts'

const BASE = 'https://api.sarvam.ai'

export class UpstreamError extends Error {
  status: number
  constructor(status: number) {
    super(`sarvam upstream ${status}`)
    this.status = status
  }
}

export async function call(path: string, key: string, body: FormData | object, timeoutMs: number) {
  const form = body instanceof FormData
  let status = 0
  const started = Date.now()
  const model = form ? body.get('model') : (body as { model?: string }).model
  const size = form ? undefined : JSON.stringify(body).length
  const report = (ok: boolean, extra: object = {}) =>
    log('llm', { path, model, ok, status, ms: Date.now() - started, requestChars: size, ...extra })
  try {
    const res = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'api-subscription-key': key, ...(form ? {} : { 'content-type': 'application/json' }) },
      body: form ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    })
    status = res.status
    if (res.ok) {
      const reply = await res.json<unknown>()
      report(true, { usage: record(reply).usage })
      return reply
    }
    await res.body?.cancel()
  } catch {
    // network error, timeout, or non-JSON success body
  }
  report(false)
  throw new UpstreamError(status)
}
