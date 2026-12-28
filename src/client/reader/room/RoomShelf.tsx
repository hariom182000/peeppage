import { pageLabel } from '../../books/merge.ts'
import type { Library } from '../../books/useLibrary.ts'
import { Link } from '../../router/Link.tsx'
import { BookCover } from '../../thumbs/BookCover.tsx'
import { Icon } from '../../ui/icons.tsx'
import { UploadButton } from '../../ui/UploadButton.tsx'

type Props = {
  open: boolean
  library: Library
  bookKey: string
  onOpen: (key: string) => void
  onFiles: (files: File[]) => void
  email: string
  onLogout: () => void
  onClose: () => void
}

export function RoomShelf({ open, library, bookKey, onOpen, onFiles, email, onLogout, onClose }: Props) {
  return (
    <aside className={open ? 'room-shelf room-shelf-open' : 'room-shelf'}>
      <div className="room-shelf-head">
        <h2><Link href="/library" title="Open my library">Your shelf</Link></h2>
        <div className="room-shelf-tools">
          <UploadButton className="icon-btn icon-btn-primary" onFiles={onFiles} label="Upload PDF">
            <Icon name="upload" size={16} />
          </UploadButton>
          <button className="icon-btn" onClick={onClose} aria-label="Hide shelf" title="Hide shelf">
            <Icon name="left" size={16} />
          </button>
        </div>
      </div>
      <nav>
        {library.books.filter((b) => b.key).map((b) => (
          <button
            key={b.docId}
            className={b.key === bookKey ? 'room-item room-item-active' : 'room-item'}
            onClick={() => onOpen(b.key!)}
            title={b.title}
          >
            <span className="room-thumb"><BookCover book={b} /></span>
            <span className="room-item-text">
              <span>{b.title}</span>
              <small>{pageLabel(b)}</small>
            </span>
          </button>
        ))}
      </nav>
      {library.message && <p className="muted" role="status">{library.message}</p>}
      <div className="room-profile">
        <span title={email}>{email}</span>
        <button className="btn btn-quiet" onClick={onLogout}>Log out</button>
      </div>
    </aside>
  )
}
