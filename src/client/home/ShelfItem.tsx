import { caption } from '../books/format.ts'
import { percentRead, type ShelfBook } from '../books/merge.ts'
import { openBook } from '../books/useUpload.ts'
import { BookCover } from '../thumbs/BookCover.tsx'

export function ShelfItem({ book }: { book: ShelfBook }) {
  return (
    <button className={`shelf-item${book.key ? '' : ' shelf-missing'}`} onClick={() => openBook(book.docId)}>
      <BookCover book={book} />
      <span className="progress"><span style={{ width: `${percentRead(book)}%` }} /></span>
      <span className="shelf-title" title={book.title}>{book.title}</span>
      <span className="shelf-sub">{book.key ? caption(book) : 'Add again to read'}</span>
    </button>
  )
}
