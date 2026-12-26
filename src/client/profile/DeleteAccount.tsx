import { type FormEvent, useState } from 'react'
import type { Library } from '../books/useLibrary.ts'
import { removeLocal } from '../reader/storage/books.ts'
import { deleteAccount } from './accountApi.ts'

type Props = { library: Library; onDeleted: () => void }

export function DeleteAccount({ library, onDeleted }: Props) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function confirm(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await deleteAccount(password)
    } catch (e) {
      setError((e as Error).message)
      return setBusy(false)
    }
    // Copies on this device belong to the deleted account and could never be opened again.
    for (const { key } of library.books) {
      if (!key) continue
      await removeLocal(key)
    }
    onDeleted()
  }

  return (
    <section className="note-card danger">
      <h2>Delete account</h2>
      <p className="muted">
        Permanently removes your details, reading progress and stories from our server, and this account's
        files from this device. It cannot be undone.
      </p>
      {!open ? (
        <button className="btn btn-quiet" onClick={() => setOpen(true)}>Delete my account…</button>
      ) : (
        <form onSubmit={confirm}>
          <label className="field">
            <span>Enter your password to confirm</span>
            <input type="password" autoComplete="current-password" maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="details-end">
            <button className="btn btn-danger" disabled={busy || !password}>
              {busy ? 'Deleting…' : 'Delete everything'}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>Keep my account</button>
          </div>
        </form>
      )}
    </section>
  )
}
