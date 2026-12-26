// What the shelf shows: books on this device plus synced progress for books that aren't here.
import type { BookProgress } from '../../shared/types.ts'
import type { LocalBook } from '../reader/storage/books.ts'

export type ShelfBook = {
  docId: string
  key: string | null // null: the PDF isn't on this device
  title: string
  pageCount: number // 0 until first opened
  lastPage: number
  secondsRead: number
  updatedAt: number // 0 = never opened
}

export function mergeShelf(local: LocalBook[], remote: BookProgress[]): ShelfBook[] {
  const synced = new Map(remote.map((r) => [r.docId, r]))
  const here = local.map((book): ShelfBook => {
    const server = synced.get(book.docId)
    synced.delete(book.docId)
    const newer = server && server.updatedAt > book.updatedAt ? server : book
    return {
      docId: book.docId,
      key: book.key,
      title: book.title,
      pageCount: newer.pageCount || book.pageCount,
      lastPage: newer.lastPage,
      secondsRead: Math.max(book.secondsRead, server?.secondsRead ?? 0),
      updatedAt: newer.updatedAt,
    }
  })
  const elsewhere = Array.from(synced.values(), (r): ShelfBook => ({
    docId: r.docId,
    key: null,
    title: r.title,
    pageCount: r.pageCount,
    lastPage: r.lastPage,
    secondsRead: r.secondsRead,
    updatedAt: r.updatedAt,
  }))
  return [...here, ...elsewhere].sort((a, b) => b.updatedAt - a.updatedAt || a.title.localeCompare(b.title))
}

export const percentRead = (b: ShelfBook) => (b.pageCount ? Math.round((b.lastPage / b.pageCount) * 100) : 0)

export const pageLabel = (b: ShelfBook) => (b.pageCount ? `${b.lastPage} / ${b.pageCount}` : 'Not opened yet')

/** Stable cover colour for a book. */
export const coverTone = (docId: string) =>
  ['accent', 'tertiary', 'primary'][(parseInt(docId.slice(0, 4), 16) || 0) % 3]!
