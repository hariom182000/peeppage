import type { User } from '../../shared/types.ts'
import { Link } from '../router/Link.tsx'
import { StoryForm } from './StoryForm.tsx'
import { useOwnStories } from './useOwnStories.ts'

function Signed({ name }: { name: string }) {
  const { own, error, submit, withdraw } = useOwnStories()
  if (!own) return <p className="muted">{error || 'Loading…'}</p>
  const pending = own.find((story) => story.status === 'pending')
  return (
    <>
      {pending ? (
        <p role="status">
          Thank you. Your story is waiting for review and is not public yet.
        </p>
      ) : (
        <StoryForm name={name} onSubmit={submit} />
      )}
      {own.length > 0 && (
        <p className="muted">
          Changed your mind?{' '}
          <button className="text-btn" onClick={withdraw}>
            Withdraw {own.length > 1 ? 'all my stories' : 'my story'}
          </button>
        </p>
      )}
      {error && <p className="auth-error" role="alert">{error}</p>}
    </>
  )
}

export function ShareStory({ viewer }: { viewer: User | null }) {
  return (
    <section className="share note-card" aria-labelledby="share-title">
      <h2 id="share-title">Share your story</h2>
      {viewer ? (
        <Signed name={viewer.name?.split(' ')[0] ?? ''} />
      ) : (
        <>
          <p>Has PeepPage changed how you read something? Sign in to tell us. We review every story first.</p>
          <Link className="btn btn-primary" href="/signin?next=%2Fstories">Sign in to share</Link>
        </>
      )}
    </section>
  )
}
