// What this browser remembers about each page, so a page seen before costs nothing and stays quiet.
// Derived from the book, so like the PDF it never goes to a server for storage.
const PREFIX = 'peeppage-page'

const name = (kind: string, key: string) => `${PREFIX}:${key}:${kind}`

/** What every page is cached and looked up by. */
export const pageKey = (docId: string, page: number) => `${docId}:${page}`

export function recall<T>(kind: string, key: string): T | undefined {
  try {
    const found = localStorage.getItem(name(kind, key))
    return found ? (JSON.parse(found) as T) : undefined
  } catch {
    return undefined
  }
}

export function remember(kind: string, key: string, value: unknown) {
  try {
    localStorage.setItem(name(kind, key), JSON.stringify(value))
  } catch {
    // full or blocked: it is simply fetched again next time
  }
}

export function forgetBook(docId: string) {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(`${PREFIX}:${docId}:`))
    .forEach((k) => localStorage.removeItem(k))
}
