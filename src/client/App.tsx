// Decides who sees what at each URL. Signed-in screens load on demand, so public pages stay light.
import { lazy, Suspense, useEffect } from 'react'
import type { Story, User } from '../shared/types.ts'
import { useSession } from './auth/useSession.ts'
import { navigate, usePath } from './router/path.ts'
import { isPrivate, nextPath, signInFor } from './router/routes.ts'
import { useDocumentMeta } from './router/useDocumentMeta.ts'
import { PublicRoutes } from './site/PublicRoutes.tsx'
import { LoadFailed, Waiting } from './ui/Waiting.tsx'

const SignedApp = lazy(() => import('./app/SignedApp.tsx'))

const isAuthPath = (path: string) => path === '/signin' || path === '/signup'

type Props = { prerendered: boolean; stories: Story[] | undefined }

export function App({ prerendered, stories }: Props) {
  const { session, logoutError, reload, logout, signIn, clear } = useSession()
  const path = usePath()
  const user: User | null = session.status === 'ready' ? session.user : null
  const ready = session.status === 'ready'
  useDocumentMeta(path, Boolean(user))

  useEffect(() => {
    if (user && isAuthPath(path)) navigate(nextPath(location.search), { replace: true })
    else if (ready && !user && isPrivate(path)) navigate(signInFor(path), { replace: true })
  }, [ready, user, path])

  // The home page address is shared: wait to know who is asking unless the server already painted it.
  const needsSession = isPrivate(path) || (path === '/' && !prerendered)
  if (needsSession && !ready) {
    return session.status === 'error' ? <LoadFailed onRetry={reload} /> : <Waiting />
  }

  if (user && (path === '/' || isPrivate(path))) {
    return (
      <Suspense fallback={<Waiting />}>
        <SignedApp key={user.id} user={user} path={path} onLogout={logout} onAccountDeleted={clear} />
        {logoutError && <div className="auth-toast auth-error" role="alert">{logoutError}</div>}
      </Suspense>
    )
  }
  return <PublicRoutes viewer={user} stories={stories} onSignedIn={signIn} onLogout={logout} />
}
