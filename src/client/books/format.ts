// Display text for books.
import type { ShelfBook } from './merge.ts'

export const greeting = (hour: number) =>
  hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0)

export function lastOpened(at: number) {
  if (!at) return 'Not opened yet'
  const days = Math.round((startOfDay(Date.now()) - startOfDay(at)) / 86_400_000)
  const when = days <= 0 ? 'today' : days === 1 ? 'yesterday' : new Date(at).toLocaleDateString()
  return `Last opened ${when}`
}

export function caption(book: ShelfBook) {
  if (!book.key) return 'Not on this device'
  return book.pageCount ? `Page ${book.lastPage} of ${book.pageCount}` : 'Not opened yet'
}

export function timeRead(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  if (!seconds) return 'No reading time yet'
  if (!minutes) return '< 1 min'
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}
