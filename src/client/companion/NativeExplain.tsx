import { useEffect, useState } from 'react'
import { LANGUAGES } from '../../shared/languages.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { fetchAccount } from '../profile/accountApi.ts'
import { api } from './api.ts'
import { cleanSelection, readingContext } from './passage.ts'
import { playClip, silence } from './voice.ts'

/** "Explain in <your language>", for the highlighted words or else the current passage. */
export function NativeExplain({ snapshot, muted }: { snapshot: ReaderSnapshot | null; muted: boolean }) {
  const [language, setLanguage] = useState<string>()
  const [answer, setAnswer] = useState<{ busy: boolean; text: string; clip?: HTMLAudioElement }>({ busy: false, text: '' })
  useEffect(() => {
    fetchAccount().then((a) => setLanguage(a.language), () => setLanguage(''))
    return silence // leaving the book stops the reading
  }, [])

  if (language === undefined) return null
  if (!language) {
    return <p className="companion-note">Add your native language in Profile to have passages explained in it.</p>
  }

  async function explain(code: string) {
    if (!snapshot) return
    silence()
    setAnswer({ busy: true, text: '' })
    const selection = cleanSelection(snapshot.selection) || undefined
    try {
      const reply = await api.explain({ ...readingContext(snapshot), selection, language: code })
      const clip = reply.audioBase64 ? new Audio(`data:audio/mpeg;base64,${reply.audioBase64}`) : undefined
      setAnswer({ busy: false, text: reply.text, clip })
      // A browser may refuse to start sound this long after the click; "Hear it again" still works.
      if (clip && !muted) playClip(clip).catch(() => {})
    } catch {
      setAnswer({ busy: false, text: "Couldn't explain that just now. Try again." })
    }
  }

  return (
    <section className="companion-assist" aria-live="polite">
      <div className="companion-actions">
        <button
          className="companion-primary"
          disabled={!snapshot || answer.busy}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => void explain(language)}
        >
          {answer.busy ? 'Explaining…' : `Explain in ${LANGUAGES[language]}`}
        </button>
      </div>
      {answer.text && (
        <article className="companion-card">
          <p lang={language}>{answer.text}</p>
          {answer.clip && (
            <div className="companion-actions">
              <button onClick={() => void playClip(answer.clip!).catch(() => {})}>Hear it again</button>
              <button onClick={silence}>Stop</button>
            </div>
          )}
        </article>
      )}
    </section>
  )
}
