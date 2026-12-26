// One open PDF: password prompt and loading states, then its pages.
import type { RefObject } from 'react'
import { Link } from '../../router/Link.tsx'
import type { ReaderSnapshot } from '../../contract.ts'
import type { Gaze } from '../gaze/gaze.ts'
import { Pages } from './Pages.tsx'
import { PasswordForm } from './PasswordForm.tsx'
import { useBook } from './useBook.ts'

type Props = {
  bookKey: string
  nav: HTMLElement | null // header slot for the page indicator
  gaze: RefObject<Gaze | null>
  onSnapshot: (snapshot: ReaderSnapshot | null) => void
}

export function BookView({ bookKey, ...pagesProps }: Props) {
  const { loaded, error, password } = useBook(bookKey)
  if (error) {
    return (
      <div className="reader-message">
        <p className="reader-error" role="alert">{error}</p>
        <Link className="btn btn-primary" href="/library">Go to my library</Link>
      </div>
    )
  }
  if (password) return <PasswordForm wrong={password.wrong} onSubmit={password.submit} />
  if (!loaded) return <p className="reader-message">Opening…</p>
  return <Pages loaded={loaded} {...pagesProps} />
}
