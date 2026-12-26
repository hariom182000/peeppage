// Thin fetch client for Sarvam. Upstream error bodies are never read into
// responses or logs: they can echo the request, which contains book text.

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
  try {
    const res = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'api-subscription-key': key, ...(form ? {} : { 'content-type': 'application/json' }) },
      body: form ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    })
    status = res.status
    if (res.ok) return await res.json<unknown>()
    await res.body?.cancel()
  } catch {
    // network error, timeout, or non-JSON success body
  }
  console.error(`sarvam ${path} failed (status ${status})`)
  throw new UpstreamError(status)
}
