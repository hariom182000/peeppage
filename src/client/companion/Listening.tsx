// The whole screen says "I'm listening": gold wash, rings flying out from the mic, louder as you speak.
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../ui/icons.tsx'
import './listening.css'

export function Listening({ onStop, onCancel }: { onStop: () => void; onCancel: () => void }) {
  useEffect(() => {
    // Ahead of everything else, so Escape ends the recording and nothing behind it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onCancel()
    }
    addEventListener('keydown', onKey, true)
    return () => removeEventListener('keydown', onKey, true)
  }, [onCancel])

  return createPortal(
    <div className="listening" role="dialog" aria-modal="true" aria-label="Listening">
      <div className="listening-core">
        {[0, 1, 2, 3].map((i) => <span key={i} className="listening-ring" style={{ animationDelay: `${i * 0.6}s` }} />)}
        <button className="listening-mic" onClick={onStop} aria-label="Stop and send" autoFocus>
          <Icon name="mic" size={38} />
        </button>
      </div>
      <p className="listening-title" role="status">Listening…</p>
      <p>Tap the mic when you're done</p>
      <button className="btn btn-quiet" onClick={onCancel}>Cancel</button>
    </div>,
    document.body,
  )
}
