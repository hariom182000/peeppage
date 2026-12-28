// Every page a visitor can see. The server renders this same component for the first paint.
import type { Story, User } from '../../shared/types.ts'
import { AuthScreen } from '../auth/AuthScreen.tsx'
import { usePath } from '../router/path.ts'
import { isPrivate } from '../router/routes.ts'
import { FaqPage } from './FaqPage.tsx'
import { Landing } from './Landing.tsx'
import { NotFound } from './NotFound.tsx'
import { PrivacyPage } from './PrivacyPage.tsx'
import { PublicFrame } from './PublicFrame.tsx'
import { StoriesPage } from './StoriesPage.tsx'

type Props = {
  viewer: User | null
  stories: Story[] | undefined
  onSignedIn?: (user: User) => void
  onLogout?: () => void
}

export function PublicRoutes({ viewer, stories, onSignedIn = () => {}, onLogout }: Props) {
  const path = usePath()
  // Private paths show the sign-in form while the redirect to it happens.
  if (path === '/signin' || path === '/signup' || isPrivate(path)) {
    return <AuthScreen mode={path === '/signup' ? 'signup' : 'login'} onSignedIn={onSignedIn} />
  }
  const page =
    path === '/' ? <Landing stories={stories} />
    : path === '/faq' ? <FaqPage />
    : path === '/privacy' ? <PrivacyPage />
    : path === '/stories' ? <StoriesPage viewer={viewer} stories={stories} />
    : <NotFound />
  return <PublicFrame viewer={viewer} onLogout={onLogout}>{page}</PublicFrame>
}
