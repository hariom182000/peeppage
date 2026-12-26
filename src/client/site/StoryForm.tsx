import { type FormEvent, useState } from 'react'
import { STORY_LIMITS } from '../../shared/story-limits.ts'
import type { StoryInput } from '../../shared/types.ts'

type Props = { name: string; onSubmit: (story: StoryInput) => Promise<void> }

export function StoryForm({ name, onSubmit }: Props) {
  const [displayName, setName] = useState(name)
  const [body, setBody] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const { nameMax, bodyMin, bodyMax } = STORY_LIMITS
  const complete = displayName.trim() && body.trim().length >= bodyMin && consent

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    await onSubmit({ displayName, body, consent })
    setBusy(false)
  }

  return (
    <form className="story-form" onSubmit={submit}>
      <label className="field">
        <span>Name to show</span>
        <input value={displayName} maxLength={nameMax} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="field">
        <span>Your story</span>
        <textarea value={body} rows={6} maxLength={bodyMax} onChange={(e) => setBody(e.target.value)} required />
        <small>{body.length} / {bodyMax} characters, at least {bodyMin}.</small>
      </label>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>I agree that PeepPage may publish this story with the name above. I can withdraw it any time.</span>
      </label>
      <button className="btn btn-primary" disabled={busy || !complete}>
        {busy ? 'Sending…' : 'Send for review'}
      </button>
    </form>
  )
}
