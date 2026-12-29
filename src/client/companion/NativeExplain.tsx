import { useEffect, useRef, useState } from 'react'
import { LANGUAGES } from '../../shared/languages.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { fetchAccount } from '../profile/accountApi.ts'
import { dropSelection } from '../roomSlots.ts'
import { api } from './api.ts'
import { cleanSelection, readingContext } from './passage.ts'
import { audioClip, deviceClip, silence, type Clip } from './voice.ts'

/** "Explain in <your language>", for the highlighted words or else the current passage. */
export function NativeExplain({ snapshot, muted }: { snapshot: ReaderSnapshot | null; muted: boolean }) {
  const [language, setLanguage] = useState<string>()
  const asked = useRef(0) // a reply for a page left behind is dropped
  const [answer, setAnswer] = useState<{ busy: boolean; text: string; clip?: Clip }>({ busy: false, text: '' })
  useEffect(() => {
    fetchAccount().then((a) => setLanguage(a.language), () => setLanguage(''))
    return silence // leaving the book stops the reading
  }, [])

  // An explanation belongs to its page: turning away clears it and stops the reading.
  useEffect(() => {
    asked.current++
    silence()
    setAnswer({ busy: false, text: '' })
  }, [snapshot?.page])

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
      const turn = ++asked.current
      const reply = await api.explain({ ...readingContext(snapshot), selection, language: code })
      if (turn !== asked.current) return
      const clip = reply.audioBase64 ? audioClip(reply.audioBase64) : (deviceClip(reply.text, code) ?? undefined)
      setAnswer({ busy: false, text: reply.text, clip })
      // Once it has been said, or shown when nothing will be said, the selection has done its job.
      const done = () => selection && dropSelection()
      // A browser may refuse to start sound this long after the click; "Hear it again" still works.
      if (clip && !muted) clip.play(done).catch(done)
      else done()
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
          {!answer.clip && !answer.busy && <p className="companion-note">No voice for this one, so here it is in writing.</p>}
          {answer.clip && (
            <div className="companion-actions">
              <button onClick={() => void answer.clip!.play().catch(() => {})}>Hear it again</button>
              <button onClick={() => {
                silence()
                dropSelection()
              }}>Stop</button>
            </div>
          )}
        </article>
      )}
    </section>
  )
}
