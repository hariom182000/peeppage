import { useState } from 'react'
import { LANGUAGES } from '../../shared/languages.ts'
import { saveLanguage } from './accountApi.ts'

export function LanguageChoice({ saved }: { saved: string }) {
  const [language, setLanguage] = useState(saved)
  const [status, setStatus] = useState('')

  async function choose(next: string) {
    setLanguage(next)
    try {
      await saveLanguage(next)
      setStatus('Saved.')
    } catch (e) {
      setStatus((e as Error).message)
    }
  }

  return (
    <section className="note-card">
      <h2>Your language</h2>
      <p className="muted">While reading, you can have a word or passage explained in it.</p>
      <label className="field">
        <span>Native language</span>
        <select value={language} onChange={(e) => void choose(e.target.value)}>
          <option value="" disabled>Choose one</option>
          {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
      </label>
      <span role="status" className="muted">{status}</span>
    </section>
  )
}
