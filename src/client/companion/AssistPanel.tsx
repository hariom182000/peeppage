import type { MouseEvent } from 'react'
import type { ReaderSnapshot } from '../contract.ts'
import { cleanSelection } from './passage.ts'
import type { Assist } from './types.ts'

type Props = { assist: Assist; snapshot: ReaderSnapshot | null; onExplain: (selection?: string) => void }

// preventDefault on mouse down keeps the text selection in the reader alive.
const keepSelection = (event: MouseEvent) => event.preventDefault()

const shorten = (text: string) => (text.length > 32 ? `${text.slice(0, 32)}…` : text)

export function AssistPanel({ assist, snapshot, onExplain }: Props) {
  const selection = cleanSelection(snapshot?.selection)
  const { definitions = [], connections = [] } = assist.result ?? {}
  const asked = assist.result?.selection.toLowerCase()
  const cards = [
    // Only a meaning the reader asked for by highlighting; the rest are underlined on the page.
    ...definitions.filter((d) => asked && asked.includes(d.term.toLowerCase())).map((d) => ({ title: d.term, text: d.meaning })),
    ...connections.map((c) => ({ title: `From page ${c.page}`, text: c.text })),
  ]

  return (
    <section className="companion-assist" aria-busy={assist.loading}>
      <div className="companion-actions">
        <button disabled={!snapshot} onMouseDown={keepSelection} onClick={() => onExplain(selection || undefined)}>
          {selection ? `Explain “${shorten(selection)}”` : 'Help with this passage'}
        </button>
      </div>
      {!cards.length && !assist.loading && !assist.notice && (
        <p className="companion-empty">
          Tap an underlined word, or select any other.
        </p>
      )}
      {assist.loading && <p className="companion-note">Looking…</p>}
      {assist.notice && <p className="companion-note">{assist.notice}</p>}
      {cards.map((card, i) => (
        <article className="companion-card" key={i}>
          <h3>{card.title}</h3>
          <p>{card.text}</p>
        </article>
      ))}
    </section>
  )
}
