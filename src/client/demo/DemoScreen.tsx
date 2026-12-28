// Replaces the sign-in and sign-up screens in the preview, so no one's details are collected.
import type { User } from '../../shared/types.ts'
import { PublicFrame } from '../site/PublicFrame.tsx'
import { enterDemo, GUEST } from './fakeApi.ts'

export function AuthScreen({ onSignedIn }: { mode: 'login' | 'signup'; onSignedIn: (user: User) => void }) {
  const start = () => {
    enterDemo()
    onSignedIn(GUEST)
  }
  return (
    <PublicFrame viewer={null}>
      <div className="wrap narrow content">
        <header className="content-head">
          <p className="eyebrow">Preview</p>
          <h1>Accounts are coming soon.</h1>
          <p className="lede">
            Try the reader now without one. Your PDF, your progress and your camera video stay in this
            browser. AI help is switched off in the preview.
          </p>
          <button className="btn btn-primary btn-large" onClick={start}>Try the demo</button>
        </header>
      </div>
    </PublicFrame>
  )
}
