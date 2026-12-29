// What the reader saved beside each paragraph: notes in the left margin, questions asked in the right.
import { useEffect, useState } from 'react'
import type { Box } from '../../contract.ts'
import { markedOn } from '../../markStore.ts'
import { onOpenNotes, openNotes, openSaved } from '../../roomSlots.ts'
import { useMarks } from '../../useMarks.ts'
import { NoteCard, type OpenNotes } from '../notes/NoteCard.tsx'

/** The middle of a paragraph on screen, wherever its page is when the tag is tapped. */
function middle(tag: Element, box: Box) {
  const area = tag.closest('.reader-page')!.getBoundingClientRect()
  return area.top + ((box.top + box.bottom) / 2) * area.height
}

export function MarkTags({ docId, page }: { docId: string; page: number }) {
  useMarks()
  const [open, setOpen] = useState<OpenNotes | null>(null)
  // One card at a time: a request for another page closes this one.
  useEffect(() => onOpenNotes((wanted) => setOpen(wanted.page === page ? wanted : null)), [page])

  return (
    <>
      {markedOn(docId, page).map(({ box, turns, notes }) => (
        <div key={`${box.top}:${box.left}`}>
          {notes.length > 0 && (
            <button
              className="mark-tag"
              data-mark="note"
              style={{ left: `max(.375rem, ${box.left * 100}% - 5rem)`, top: `${box.top * 100}%` }}
              title="Read your notes"
              onClick={() => openNotes({ page, box })}
            >
              Note · {notes.length}
            </button>
          )}
          {turns.length > 0 && (
            <button
              className="mark-tag"
              data-mark="asked"
              style={{ left: `min(${box.right * 100}% + .5rem, 100% - 5rem)`, top: `${box.top * 100}%` }}
              title="See what you asked here"
              onClick={(e) => openSaved({ clientY: middle(e.currentTarget, box) })}
            >
              Asked · {turns.length}
            </button>
          )}
        </div>
      ))}
      {open && <NoteCard key={`${open.box.top}:${open.quote}`} docId={docId} open={open} onClose={() => setOpen(null)} />}
    </>
  )
}
