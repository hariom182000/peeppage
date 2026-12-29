// Starts a note: N, or the button that appears in the left margin beside selected text.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { openNotes, passageAt } from '../../roomSlots.ts'
import './notes.css'

const QUOTE = 200
const clip = (text: string) => {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length > QUOTE ? `${flat.slice(0, QUOTE)}…` : flat
}

function selectedInBook() {
  const selection = getSelection()
  if (!selection || selection.isCollapsed) return null
  const page = selection.anchorNode?.parentElement?.closest('.textLayer')?.closest('.reader-page')
  if (!page) return null
  const { top, height } = selection.getRangeAt(0).getBoundingClientRect()
  return { text: selection.toString(), top, y: top + height / 2, left: page.getBoundingClientRect().left }
}

/** A note is about the selected text, or else the paragraph being read. */
async function start() {
  const selected = selectedInBook()
  const found = await passageAt(selected?.y ?? innerHeight * 0.4)
  if (found) openNotes({ page: found.page, box: found.box, quote: clip(selected?.text || found.activeBlock) })
}

export function NoteStarter() {
  const [beside, setBeside] = useState<{ left: number; top: number } | null>(null)

  useEffect(() => {
    let timer = 0
    let pressed = false // the button waits for the drag to end, or it gets in the way of it
    const follow = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const selected = selectedInBook()
        if (!pressed) setBeside(selected && { left: selected.left + 8, top: selected.top })
      }, 200)
    }
    const hide = () => setBeside(null)
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest('.note-start')) return
      pressed = true
      hide()
    }
    const onUp = () => {
      if (!pressed) return
      pressed = false
      follow()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('pointerup', onUp)
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as Element).closest?.('input, textarea, select')) return
      e.preventDefault()
      void start()
    }
    document.addEventListener('selectionchange', follow)
    addEventListener('scroll', hide, { capture: true, passive: true })
    addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('selectionchange', follow)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
      removeEventListener('scroll', hide, { capture: true })
      removeEventListener('keydown', onKey)
    }
  }, [])

  if (!beside) return null
  return createPortal(
    // Keeps the selection alive, so the note can be about it.
    <button
      className="note-start"
      style={beside}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        setBeside(null)
        void start()
      }}
    >
      + Note
    </button>,
    document.body,
  )
}
