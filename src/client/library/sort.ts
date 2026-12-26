import { percentRead, type ShelfBook } from '../books/merge.ts'

export const SORTS = { recent: 'Recently read', title: 'Title', progress: 'Progress' }
export type Sort = keyof typeof SORTS

const compare: Record<Sort, (a: ShelfBook, b: ShelfBook) => number> = {
  recent: (a, b) => b.updatedAt - a.updatedAt,
  title: () => 0,
  progress: (a, b) => percentRead(b) - percentRead(a),
}

export function arrange(books: ShelfBook[], query: string, sort: Sort) {
  const wanted = query.trim().toLocaleLowerCase()
  return books
    .filter((book) => book.title.toLocaleLowerCase().includes(wanted))
    .sort((a, b) => compare[sort](a, b) || a.title.localeCompare(b.title))
}
