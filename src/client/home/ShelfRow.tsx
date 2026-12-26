import type { ShelfBook } from '../books/merge.ts'
import { Link } from '../router/Link.tsx'
import { ShelfItem } from './ShelfItem.tsx'
import { useAutoScroll } from './useAutoScroll.ts'

const SHOWN = 12

/** A quiet carousel of covers; centred and still while it fits. */
export function ShelfRow({ books }: { books: ShelfBook[] }) {
  const row = useAutoScroll()
  return (
    <section className="shelf" aria-labelledby="shelf-title">
      <h2 id="shelf-title">Your shelf</h2>
      <div ref={row} className="shelf-row" tabIndex={0} role="group" aria-label="Books">
        {books.slice(0, SHOWN).map((book) => <ShelfItem key={book.docId} book={book} />)}
      </div>
      <Link className="btn btn-quiet btn-large" href="/library">View all books ({books.length})</Link>
    </section>
  )
}
