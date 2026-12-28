import { useEffect, useState } from 'react'
import type { Account, User } from '../../shared/types.ts'
import { AppFrame } from '../app/AppFrame.tsx'
import type { Library } from '../books/useLibrary.ts'
import { useUpload } from '../books/useUpload.ts'
import { Link } from '../router/Link.tsx'
import { fetchAccount } from './accountApi.ts'
import { DeleteAccount } from './DeleteAccount.tsx'
import { DetailsForm } from './DetailsForm.tsx'
import { LanguageChoice } from './LanguageChoice.tsx'
import { PrivacyChoices } from './PrivacyChoices.tsx'
import { ReadingTotals } from './ReadingTotals.tsx'
import { ThemeChoice } from './ThemeChoice.tsx'
import './profile.css'

type Props = { library: Library; user: User; onLogout: () => void; onDeleted: () => void }

export function ProfilePage({ library, user, onLogout, onDeleted }: Props) {
  const upload = useUpload(library, user.id)
  const [account, setAccount] = useState<Account | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    fetchAccount().then(setAccount, (e: Error) => setError(e.message))
  }, [])

  return (
    <AppFrame onFiles={upload}>
      <div className="wrap narrow">
        <header className="page-head">
          <div>
            <h1>Profile</h1>
            <p className="muted">
              {user.email}
              {account && ` · reading with us since ${new Date(account.memberSince).toLocaleDateString()}`}
            </p>
          </div>
          <button className="btn btn-quiet" onClick={onLogout}>Sign out</button>
        </header>
        <div className="profile">
          <ReadingTotals books={library.books} />
          {account ? <DetailsForm account={account} /> : <p className="muted" role="status">{error || 'Loading your details…'}</p>}
          {account && <LanguageChoice saved={account.language} />}
          <PrivacyChoices />
          <ThemeChoice />
          <section className="note-card">
            <h2>Your story</h2>
            <p className="muted">
              Tell others what reading with PeepPage is like, or withdraw something you shared.{' '}
              <Link href="/stories">Go to reader stories.</Link>
            </p>
          </section>
          <DeleteAccount library={library} onDeleted={onDeleted} />
        </div>
      </div>
    </AppFrame>
  )
}
