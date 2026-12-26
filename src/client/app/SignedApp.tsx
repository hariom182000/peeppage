// The signed-in screens. The reading room (pdf.js, eye tracking, AI help) loads only when opened.
import { lazy, Suspense, useEffect } from 'react'
import type { User } from '../../shared/types.ts'
import { useLibrary } from '../books/useLibrary.ts'
import { Home } from '../home/Home.tsx'
import { LibraryPage } from '../library/LibraryPage.tsx'
import { ProfilePage } from '../profile/ProfilePage.tsx'
import { readingId } from '../router/routes.ts'
import { Waiting } from '../ui/Waiting.tsx'
import { Logout } from './AppFrame.tsx'

const ReadingRoom = lazy(() => import('../reader/ReadingRoom.tsx'))

type Props = { user: User; path: string; onLogout: () => void; onAccountDeleted: () => void }

export default function SignedApp({ user, path, onLogout, onAccountDeleted }: Props) {
  const library = useLibrary(user.id)
  const { refresh } = library
  const docId = readingId(path)
  // Progress moves while reading, so look again on each arrival elsewhere.
  useEffect(() => {
    if (!docId) void refresh()
  }, [path, docId, refresh])

  if (docId) {
    return (
      <Suspense fallback={<Waiting />}>
        <ReadingRoom library={library} user={user} docId={docId} onLogout={onLogout} />
      </Suspense>
    )
  }
  return (
    <Logout.Provider value={onLogout}>
      {path === '/library' ? (
        <LibraryPage library={library} owner={user.id} />
      ) : path === '/profile' ? (
        <ProfilePage library={library} user={user} onLogout={onLogout} onDeleted={onAccountDeleted} />
      ) : (
        <Home library={library} user={user} />
      )}
    </Logout.Provider>
  )
}
