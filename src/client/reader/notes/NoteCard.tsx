// The notes on one paragraph, on a card in the page's left margin.
import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { Box } from '../../contract.ts'
import { addNote, notesAt } from '../../markStore.ts'
import { dropSelection } from '../../roomSlots.ts'
import { Icon } from '../../ui/icons.tsx'
import { useClickOutside } from '../../ui/useClickOutside.ts'
import { hasDraft, NoteBox } from '../../ui/NoteBox.tsx'
import { NoteItem } from './NoteItem.tsx'
import { useBesideParagraph } from './useBesideParagraph.ts'
import './notes.css'

/** `quote` is there when a new note is being started. */
export type OpenNotes = { page: number; box: Box; quote?: string }

export function NoteCard({ docId, open, onClose }: { docId: string; open: OpenNotes; onClose: () => void }) {
  const { card, at } = useBesideParagraph(open)
  const notes = notesAt(docId, open.page, open.box)
  const draft = `${docId}:${open.page}:${open.box.top}`
  const [adding, setAdding] = useState(open.quote !== undefined || hasDraft(draft))
  useClickOutside('.note-card', onClose)
  const quote = open.quote ?? notes[0]?.question ?? ''

  return createPortal(
    <div ref={card} className="note-card" style={at} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <header>
        <span className="eyebrow">{notes.length > 1 ? `${notes.length} notes` : 'Note'} · page {open.page}</span>
        <button className="note-icon" onClick={onClose} aria-label="Close notes" title="Close (Esc)">
          <Icon name="close" size={14} />
        </button>
      </header>
      <div className="note-scroll">
        {quote && <q>{quote}</q>}
        {notes.length > 0 && (
          <ul>
            {notes.map((note) => (
              <NoteItem key={note.id} docId={docId} note={note} onSaved={onClose} onLast={notes.length === 1 && !adding ? onClose : undefined} />
            ))}
          </ul>
        )}
      </div>
      {adding ? (
        <NoteBox
          label="What do you make of this?"
          draft={draft}
          onCancel={() => (notes.length ? setAdding(false) : onClose())}
          onSave={async (text) => {
            if (!(await addNote(docId, open.page, open.box, quote, text))) return false
            dropSelection()
            onClose()
            return true
          }}
        />
      ) : (
        <button className="note-add" onClick={() => setAdding(true)}>+ Add a note</button>
      )}
    </div>,
    document.body,
  )
}
