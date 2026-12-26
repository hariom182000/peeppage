import { coverTone, type ShelfBook } from '../books/merge.ts'
import { useThumbnail } from './useThumbnail.ts'
import './cover.css'

/** The book's first page; a plain titled cover when the file isn't here or can't be drawn. */
export function BookCover({ book }: { book: ShelfBook }) {
  const image = useThumbnail(book.key)
  if (image) return <span className="cover cover-page"><img src={image} alt="" /></span>
  return (
    <span className={`cover tone-${coverTone(book.docId)}`}>
      <span className="cover-title">{book.title}</span>
    </span>
  )
}
