// The reader's own question, typed or spoken, answered on the glass with its source lines marked.
import { createPortal } from 'react-dom'
import type { ReaderSnapshot } from '../contract.ts'
import { Icon } from '../ui/icons.tsx'
import { useClickOutside } from '../ui/useClickOutside.ts'
import type { Controller } from './controller.ts'
import { Glass } from './Glass.tsx'
import { Listening } from './Listening.tsx'
import { useAsk } from './useAsk.ts'
import './ask.css'

type Props = { snapshot: ReaderSnapshot | null; muted: boolean; controller: Controller }

export function Ask({ snapshot, muted, controller }: Props) {
  const ask = useAsk(snapshot, muted, controller)
  useClickOutside('.nudge, .listening', ask.anchor ? ask.close : null)

  if (!ask.anchor) {
    return createPortal(
      <button className="btn btn-primary ask-button" disabled={!snapshot} title="Ask (A)" onClick={ask.open}>
        Ask
      </button>,
      document.body,
    )
  }
  const { busy, notice, reply } = ask
  return (
    <Glass shape="card" anchor={ask.anchor} quotes={reply?.quotes} onClose={ask.close} onDrag={(y) => void ask.retarget(y)}>
      <header className="ask-head drag-handle" title="Drag me level with another paragraph">
        <span className="eyebrow"><span className="ask-grip" aria-hidden="true">⠿</span> Ask about this part</span>
        <button className="ask-icon" onClick={ask.close} aria-label="Close" title="Close (Esc)">
          <Icon name="close" size={16} />
        </button>
      </header>
      {(ask.turns.length > 0 || busy) && (
        <div className="ask-thread">
          {ask.turns.map((turn, i) => {
            const latest = Boolean(reply) && i === ask.turns.length - 1
            return (
              <div className="ask-turn" key={i} ref={latest ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}>
                <p className="ask-mine">{turn.question === ask.turns[i - 1]?.question ? 'Dig deeper' : turn.question}</p>
                <div className={latest ? 'ask-answer' : undefined}>
                  <p lang={latest ? reply!.language : undefined}>{turn.answer}</p>
                </div>
              </div>
            )
          })}
          {busy && (
            <div className="ask-turn" ref={(el) => el?.scrollIntoView({ block: 'nearest' })}>
              <p className="ask-mine">{ask.pending || 'Listening back…'}</p>
              <div className="ask-wait" role="status" aria-label="Thinking"><span /><span /><span /></div>
            </div>
          )}
        </div>
      )}
      {ask.suggested.length > 0 && (
        <div className="ask-suggested">
          {ask.suggested.map((text) => (
            <button key={text} className="ask-suggestion" onClick={() => void ask.send(text)}>{text}</button>
          ))}
        </div>
      )}
      {notice && <p className="companion-error">{notice}</p>}
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault()
          void ask.send()
        }}
      >
        <input autoFocus aria-label="Your question" value={ask.question} maxLength={300} placeholder={reply ? 'Ask something else about it' : "What's unclear?"} onChange={(e) => ask.setQuestion(e.target.value)} />
        <button type="button" className="ask-icon" disabled={busy} onClick={() => void ask.record()} aria-label="Ask by voice" title="Ask by voice">
          <Icon name="mic" size={18} />
        </button>
        <button className="ask-icon ask-send" disabled={busy || !ask.question.trim()} aria-label="Send question" title="Send">
          <Icon name="send" size={18} />
        </button>
      </form>
      {ask.language && (
        <label className="ask-chip">
          <input type="checkbox" checked={ask.native} onChange={(e) => ask.setNative(e.target.checked)} />
          Answer in {ask.languageName}
        </label>
      )}
      {reply && (
        <footer className="ask-foot">
          {ask.clip && (
            <button className="ask-icon" onClick={ask.replay} aria-label="Hear it again" title="Hear it again">
              <Icon name="sound" size={16} />
            </button>
          )}
          {!reply.refused && !reply.deeper && (
            <button className="btn btn-primary" onClick={ask.digDeeper}>Dig deeper</button>
          )}
          <button className="btn btn-quiet" onClick={ask.close}>Back to reading</button>
        </footer>
      )}
      {ask.recording && <Listening onStop={ask.stopRecording} onCancel={ask.cancelRecording} />}
    </Glass>
  )
}
