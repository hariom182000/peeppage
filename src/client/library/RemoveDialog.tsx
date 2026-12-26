import { useEffect, useRef, useState } from 'react'
import type { ShelfBook } from '../books/merge.ts'
import type { Removal } from '../books/useLibrary.ts'

type Props = { book: ShelfBook; onConfirm: (removal: Removal) => void; onClose: () => void }

export function RemoveDialog({ book, onConfirm, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const here = Boolean(book.key)
  const [file, setFile] = useState(here)
  const [progress, setProgress] = useState(!here)
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="dialog" onClose={onClose} aria-labelledby="remove-title">
      <h2 id="remove-title">Remove “{book.title}”?</h2>
      {here && (
        <label className="check">
          <input type="checkbox" checked={file} onChange={(e) => setFile(e.target.checked)} />
          <span><strong>Remove the file from this device.</strong> Your own copy of the PDF is not touched.</span>
        </label>
      )}
      <label className="check">
        <input type="checkbox" checked={progress} onChange={(e) => setProgress(e.target.checked)} />
        <span>
          <strong>Delete synced progress from my account.</strong> Your place and reading time.
          {here && !file && ' If you keep the file and open it again, it syncs again.'}
        </span>
      </label>
      <div className="dialog-actions">
        <button className="btn btn-quiet" onClick={onClose} autoFocus>Cancel</button>
        <button className="btn btn-primary" disabled={!file && !progress} onClick={() => onConfirm({ file, progress })}>
          Remove
        </button>
      </div>
    </dialog>
  )
}
