import { useState } from 'react'
import { fingerprint } from '../books/importPdf.ts'
import type { ShelfBook } from '../books/merge.ts'
import { Link } from '../router/Link.tsx'
import { fileDrop } from '../ui/fileDrop.ts'
import { Icon } from '../ui/icons.tsx'
import { UploadButton } from '../ui/UploadButton.tsx'

type Props = { docId: string; book: ShelfBook | undefined; onFile: (file: File) => Promise<void> }

/** The account knows this book but this browser has no copy of the PDF. */
export function AddAgain({ docId, book, onFile }: Props) {
  const [wrong, setWrong] = useState(false)

  async function add([file]: File[]) {
    if (!file) return
    // Only the very same file can carry on from the saved page.
    const same = (await fingerprint(await file.arrayBuffer())) === docId
    setWrong(!same)
    if (same) await onFile(file)
  }

  return (
    <main className="reader-message add-again" {...fileDrop((files) => void add(files))}>
      <h1>{book ? `Add “${book.title}” again` : 'Add this book again'}</h1>
      <p>
        Your <em>privacy</em> comes first, so your books stay on your device. We never upload them. If your
        browser clears its data, or you switch devices, just add the PDF again.
      </p>
      {book && book.pageCount > 0 && <p>Your place is saved: page {book.lastPage} of {book.pageCount}.</p>}
      <UploadButton className="btn btn-primary btn-large" onFiles={(files) => void add(files)}>
        <Icon name="upload" size={18} />
        Choose the PDF
      </UploadButton>
      {wrong && <p role="alert">That is a different file. Choose the same PDF you added before.</p>}
      <Link className="btn btn-quiet" href="/">Back to home</Link>
    </main>
  )
}
