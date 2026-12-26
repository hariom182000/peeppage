import { caption, lastOpened, timeRead } from '../books/format.ts'
import { percentRead, type ShelfBook } from '../books/merge.ts'
import { openBook } from '../books/useUpload.ts'
import { BookCover } from '../thumbs/BookCover.tsx'
import { Icon } from '../ui/icons.tsx'

type Props = { book: ShelfBook; onRemove: () => void }

export function BookTile({ book, onRemove }: Props) {
  const { docId, title } = book
  return (
    <li className="tile">
      <button className="tile-cover" onClick={() => openBook(docId)} aria-label={`Open ${title}`}>
        <BookCover book={book} />
      </button>
      <div className="tile-body">
        <h2 title={title}>{title}</h2>
        <span className="progress"><span style={{ width: `${percentRead(book)}%` }} /></span>
        <p>{caption(book)}{book.pageCount > 0 && ` · ${percentRead(book)}%`}</p>
        <p>{timeRead(book.secondsRead)}</p>
        <p>{lastOpened(book.updatedAt)}</p>
        <div className="tile-actions">
          <button className="btn btn-quiet" onClick={() => openBook(docId)}>Open</button>
          <button className="icon-btn" onClick={onRemove} aria-label={`Remove ${title}`} title="Remove">
            <Icon name="trash" size={16} />
          </button>
        </div>
      </div>
    </li>
  )
}
