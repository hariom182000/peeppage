// Every PDF the reader has, on this device or synced.
import { useState } from 'react'
import { AppFrame } from '../app/AppFrame.tsx'
import type { ShelfBook } from '../books/merge.ts'
import type { Library } from '../books/useLibrary.ts'
import { useUpload } from '../books/useUpload.ts'
import { FirstBook } from '../home/FirstBook.tsx'
import '../home/home.css'
import { BookTile } from './BookTile.tsx'
import { LibraryToolbar } from './LibraryToolbar.tsx'
import { RemoveDialog } from './RemoveDialog.tsx'
import { arrange, type Sort } from './sort.ts'
import './library.css'

export function LibraryPage({ library, owner }: { library: Library; owner: string }) {
  const { books, loaded, message, remove } = library
  const upload = useUpload(library, owner)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>('recent')
  const [removing, setRemoving] = useState<ShelfBook | null>(null)
  const shown = arrange(books, query, sort)

  return (
    <AppFrame onFiles={upload}>
      <div className="wrap">
        <header className="page-head">
          <div>
            <h1>My library</h1>
            <p className="muted">{books.length} {books.length === 1 ? 'book' : 'books'}</p>
          </div>
          {books.length > 0 && (
            <LibraryToolbar query={query} onQuery={setQuery} sort={sort} onSort={setSort} />
          )}
        </header>
        {message && <p className="app-message" role="status">{message}</p>}
        {!loaded && <p className="muted" role="status">Loading your books…</p>}
        {loaded && !books.length && <FirstBook onFiles={upload} />}
        {books.length > 0 && !shown.length && <p className="muted">No title matches “{query}”.</p>}
        <ul className="grid">
          {shown.map((book) => (
            <BookTile key={book.docId} book={book} onRemove={() => setRemoving(book)} />
          ))}
        </ul>
      </div>
      {removing && (
        <RemoveDialog
          book={removing}
          onClose={() => setRemoving(null)}
          onConfirm={(removal) => {
            setRemoving(null)
            void remove(removing, removal)
          }}
        />
      )}
    </AppFrame>
  )
}
