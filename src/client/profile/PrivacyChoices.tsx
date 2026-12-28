import { useEffect, useState } from 'react'
import type { Consent } from '../../shared/types.ts'
import { forgetHistory } from '../companion/historyApi.ts'
import { Link } from '../router/Link.tsx'
import { fetchConsent, saveConsent } from './consentApi.ts'

export function PrivacyChoices() {
  const [consent, setConsent] = useState<Consent>()
  const [status, setStatus] = useState('')
  useEffect(() => {
    fetchConsent().then(setConsent, (e: Error) => setStatus(e.message))
  }, [])

  async function run(task: () => Promise<unknown>, done: string) {
    try {
      await task()
      setStatus(done)
    } catch (e) {
      setStatus((e as Error).message)
    }
  }

  const set = (camera: boolean, history: boolean) =>
    run(async () => setConsent(await saveConsent(camera, history)), 'Saved.')

  return (
    <section className="note-card">
      <h2>Privacy</h2>
      {consent && (
        <>
          <label className="auth-check">
            <input type="checkbox" checked={consent.camera} onChange={(e) => void set(e.target.checked, consent.history)} />
            Use my camera while I read
          </label>
          <label className="auth-check">
            <input type="checkbox" checked={consent.history} onChange={(e) => void set(consent.camera, e.target.checked)} />
            Keep my reading history (numbers only) to personalise help
          </label>
        </>
      )}
      <div className="nudge-actions">
        <button className="btn btn-quiet" onClick={() => void run(forgetHistory, 'Your reading history is deleted.')}>
          Delete my reading history
        </button>
        <Link className="btn btn-quiet" href="/privacy">Privacy policy</Link>
      </div>
      <span role="status" className="muted">{status}</span>
    </section>
  )
}
