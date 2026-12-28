// The reader's own question, typed or spoken, answered on the glass with its source lines marked.
import { createPortal } from 'react-dom'
import type { ReaderSnapshot } from '../contract.ts'
import { Icon } from '../ui/icons.tsx'
import type { Controller } from './controller.ts'
import { Glass } from './Glass.tsx'
import { Listening } from './Listening.tsx'
import { useAsk } from './useAsk.ts'
import './ask.css'

type Props = { snapshot: ReaderSnapshot | null; muted: boolean; controller: Controller }

export function Ask({ snapshot, muted, controller }: Props) {
  const ask = useAsk(snapshot, muted, controller)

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
    <Glass shape="card" anchor={ask.anchor} quotes={reply?.quotes} onClose={ask.close}>
      <header className="ask-head">
        <span className="eyebrow">Ask about this part</span>
        <button className="ask-icon" onClick={ask.close} aria-label="Close" title="Close (Esc)">
          <Icon name="close" size={16} />
        </button>
      </header>
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault()
          void ask.send()
        }}
      >
        <input autoFocus aria-label="Your question" value={ask.question} maxLength={300} placeholder="What's unclear?" onChange={(e) => ask.setQuestion(e.target.value)} />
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
      {busy && <div className="ask-wait" role="status" aria-label="Thinking"><span /><span /><span /></div>}
      {notice && <p className="companion-error">{notice}</p>}
      {reply && !busy && (
        <div className="ask-answer">
          <p lang={reply.language}>{reply.answer}</p>
          <footer className="ask-foot">
            {ask.clip && (
              <button className="ask-icon" onClick={ask.replay} aria-label="Hear it again" title="Hear it again">
                <Icon name="sound" size={16} />
              </button>
            )}
            <button className="btn btn-quiet" onClick={ask.close}>Back to reading</button>
          </footer>
        </div>
      )}
      {ask.recording && <Listening onStop={ask.stopRecording} onCancel={ask.cancelRecording} />}
    </Glass>
  )
}
