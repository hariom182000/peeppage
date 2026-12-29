// Somewhere to write: keeps the words until they are safely saved.
import { useEffect, useState } from 'react'
import { announceWriting } from '../roomSlots.ts'
import './noteBox.css'

// Half-written words outlive a card closed by a stray click; only Save or Cancel let them go.
const drafts = new Map<string, string>()
export const hasDraft = (key: string) => drafts.has(key)

type Props = {
  label: string
  draft?: string // where to keep unsaved words
  initial?: string
  autoFocus?: boolean
  onSave: (text: string) => Promise<boolean>
  onCancel: () => void
  cancel?: string
}

export function NoteBox({ label, draft = '', initial = '', autoFocus = true, onSave, onCancel, cancel = 'Cancel' }: Props) {
  const [text, setText] = useState(drafts.get(draft) ?? initial)
  const write = (words: string) => {
    setText(words)
    if (draft) drafts.set(draft, words)
  }
  const cancelWriting = () => {
    drafts.delete(draft)
    onCancel()
  }
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle')
  // Nothing interrupts someone who is writing.
  useEffect(() => () => void announceWriting(false), [])

  async function save() {
    if (!text.trim() || state === 'saving') return
    setState('saving')
    if (await onSave(text.trim())) drafts.delete(draft)
    else setState('failed')
  }

  return (
    <div className="note-box">
      <textarea
        aria-label={label}
        placeholder={label}
        value={text}
        maxLength={4000}
        rows={4}
        autoFocus={autoFocus}
        onChange={(e) => write(e.target.value)}
        onFocus={() => announceWriting(true)}
        onBlur={() => announceWriting(false)}
        onKeyDown={(e) => {
          e.stopPropagation() // typing is not a shortcut, and must not scroll or zoom the book
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void save()
          if (e.key === 'Escape') cancelWriting()
        }}
      />
      {state === 'failed' && <p className="companion-error">Not saved. Check your connection and try again.</p>}
      <div className="note-actions">
        <small>{navigator.platform.startsWith('Mac') ? '⌘' : 'Ctrl'} + Enter saves</small>
        <button className="btn btn-quiet" onClick={cancelWriting}>{cancel}</button>
        <button className="btn btn-primary" disabled={!text.trim() || state === 'saving'} onClick={() => void save()}>
          {state === 'saving' ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}
