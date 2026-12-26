import { timeRead } from '../books/format.ts'
import type { ShelfBook } from '../books/merge.ts'

export function ReadingTotals({ books }: { books: ShelfBook[] }) {
  const seconds = books.reduce((sum, book) => sum + book.secondsRead, 0)
  const totals = [
    ['Time reading', seconds ? timeRead(seconds) : '0 min'],
    ['Books', books.length],
    ['Started', books.filter((b) => b.updatedAt > 0).length],
    ['Reached the last page', books.filter((b) => b.pageCount > 0 && b.lastPage === b.pageCount).length],
  ]
  return (
    <section aria-label="Reading totals">
      <dl className="totals">
        {totals.map(([label, value]) => (
          <div key={label} className="note-card">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
