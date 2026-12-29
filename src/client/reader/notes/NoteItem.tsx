import { useLayoutEffect, useRef, useState } from 'react'
import type { Mark } from '../../../shared/types.ts'
import { editNote, removeNote } from '../../markStore.ts'
import { Icon } from '../../ui/icons.tsx'
import { hasDraft, NoteBox } from '../../ui/NoteBox.tsx'

type Props = { docId: string; note: Mark; editing: boolean; onSaved: () => void; onLast?: () => void }

export function NoteItem({ docId, note, editing, onSaved, onLast }: Props) {
  const draft = `note:${note.id}`
  const [mode, setMode] = useState<'read' | 'edit' | 'delete'>(editing || hasDraft(draft) ? 'edit' : 'read')
  const [whole, setWhole] = useState(false)
  const [long, setLong] = useState(false)
  const text = useRef<HTMLParagraphElement>(null)
  // A long note starts folded, so one never pushes the rest out of sight.
  useLayoutEffect(() => {
    if (text.current && !whole) setLong(text.current.scrollHeight > text.current.clientHeight + 1)
  }, [note.answer, mode, whole])

  if (mode === 'edit') {
    return (
      <li>
        <NoteBox
          label="Your note"
          draft={draft}
          initial={note.answer}
          onCancel={() => setMode('read')}
          onSave={async (changed) => {
            if (!(await editNote(docId, note.id!, changed))) return false
            onSaved()
            return true
          }}
        />
      </li>
    )
  }

  return (
    <li>
      <p ref={text} className={whole ? 'note-text' : 'note-text note-folded'}>{note.answer}</p>
      {mode === 'delete' ? (
        <div className="note-row note-confirm">
          <span>Delete this note?</span>
          <button className="note-link note-danger" onClick={() => void removeNote(docId, note.id!).then((gone) => gone && onLast?.())}>
            Delete
          </button>
          <button className="note-link" onClick={() => setMode('read')}>Keep</button>
        </div>
      ) : (
        <div className="note-row">
          {(long || whole) && (
            <button className="note-link" aria-expanded={whole} onClick={() => setWhole(!whole)}>{whole ? 'Show less' : 'Show more'}</button>
          )}
          <span className="note-space" />
          <button className="note-icon" onClick={() => setMode('edit')} aria-label="Edit note" title="Edit">
            <Icon name="pencil" size={14} />
          </button>
          <button className="note-icon" onClick={() => setMode('delete')} aria-label="Delete note" title="Delete">
            <Icon name="trash" size={14} />
          </button>
        </div>
      )}
    </li>
  )
}
