// Progress sync with the books API. Every caller treats failure as non-fatal.
import type { BookProgress, BookProgressInput } from '../../../shared/types.ts'

const url = (docId: string) => `/api/books/${encodeURIComponent(docId)}`
const timeout = () => AbortSignal.timeout(5000)

/** null = the server has no progress for this book; throws if we couldn't find out. */
export async function fetchProgress(docId: string): Promise<BookProgress | null> {
  const res = await fetch(url(docId), { signal: timeout() })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`GET book: ${res.status}`)
  return ((await res.json()) as { book: BookProgress }).book
}

export async function saveProgress(docId: string, input: BookProgressInput, keepalive: boolean) {
  const res = await fetch(url(docId), {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
    keepalive,
  })
  if (!res.ok) throw new Error(`PUT book: ${res.status}`)
}

export async function deleteProgress(docId: string) {
  const res = await fetch(url(docId), { method: 'DELETE', signal: timeout() })
  if (!res.ok) throw new Error(`DELETE book: ${res.status}`)
}

export async function fetchLibrary(): Promise<BookProgress[]> {
  try {
    const res = await fetch('/api/books', { signal: timeout() })
    return res.ok ? (((await res.json()) as { books: BookProgress[] }).books ?? []) : []
  } catch {
    return []
  }
}
