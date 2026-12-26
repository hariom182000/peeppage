// On-device library. PDF bytes are kept in IndexedDB and are never uploaded.
// Records are scoped by user id so accounts sharing a browser don't see each other's books.
import { run } from './idb.ts'

export type LocalBook = {
  key: string // `${owner}:${docId}`
  owner: string
  docId: string // SHA-256 of the bytes
  title: string
  pageCount: number
  lastPage: number
  scrollRatio: number
  secondsRead: number
  updatedAt: number
}

// Used when IndexedDB is unavailable (private windows, quota): books last until reload.
const memory = { books: new Map<string, LocalBook>(), files: new Map<string, Blob>() }

export async function listLocal(owner: string): Promise<LocalBook[]> {
  const stored = await run<LocalBook[]>('books', 'readonly', (s) => s.getAll()).catch(() => [])
  const all = new Map([...stored.map((b) => [b.key, b] as const), ...memory.books])
  return [...all.values()].filter((b) => b.owner === owner).sort((a, b) => a.title.localeCompare(b.title))
}

export async function getLocal(key: string): Promise<LocalBook | undefined> {
  return (
    memory.books.get(key) ??
    (await run<LocalBook>('books', 'readonly', (s) => s.get(key)).catch(() => undefined))
  )
}

export async function putLocal(book: LocalBook) {
  try {
    await run('books', 'readwrite', (s) => s.put(book, book.key))
  } catch {
    memory.books.set(book.key, book)
  }
}

/** Returns false if the file could only be kept in memory. */
export async function putFile(key: string, file: Blob): Promise<boolean> {
  try {
    await run('files', 'readwrite', (s) => s.put(file, key))
    return true
  } catch {
    memory.files.set(key, file)
    return false
  }
}

export async function getFile(key: string): Promise<Blob | undefined> {
  return (
    memory.files.get(key) ?? (await run<Blob>('files', 'readonly', (s) => s.get(key)).catch(() => undefined))
  )
}

export async function removeLocal(key: string) {
  memory.books.delete(key)
  memory.files.delete(key)
  await run('books', 'readwrite', (s) => s.delete(key)).catch(() => {})
  await run('files', 'readwrite', (s) => s.delete(key)).catch(() => {})
}
