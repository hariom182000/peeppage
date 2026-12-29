// What the reader saved on paragraphs: questions asked and notes written. Kept in their account and held
// in memory while a book is open.
import type { AskTurn, Mark } from '../shared/types.ts'
import type { Box } from './contract.ts'

const SHOWN = 20 // answers per paragraph
export const CHANGED = 'peeppage:marks'

let book = { docId: '', marks: [] as Mark[] }

const url = (docId: string, id?: number) => `/api/books/${encodeURIComponent(docId)}/marks${id ? `/${id}` : ''}`
const same = (a: Box, b: Box) => Math.abs(a.top - b.top) < 0.005 && Math.abs(a.left - b.left) < 0.005
const changed = () => dispatchEvent(new Event(CHANGED))

const send = (path: string, method: string, body?: object) =>
  fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
    .catch(() => null)

/** Called when a book opens. Nothing from another book, or another reader, is carried over. */
export async function loadMarks(docId: string) {
  book = { docId, marks: [] }
  changed()
  const reply = await fetch(url(docId)).catch(() => null)
  if (!reply?.ok || book.docId !== docId) return
  const { marks } = (await reply.json()) as { marks: Mark[] }
  book.marks = marks
  changed()
}

const marksOf = (docId: string) => (docId === book.docId ? book.marks : [])

/** One entry per marked paragraph on this page. */
export function markedOn(docId: string, page: number) {
  const found: { box: Box; turns: AskTurn[]; notes: number[] }[] = []
  for (const mark of marksOf(docId)) {
    if (mark.page !== page) continue
    let at = found.find((a) => same(a.box, mark.box))
    if (!at) found.push((at = { box: mark.box, turns: [], notes: [] }))
    if (mark.kind === 'note') at.notes.push(mark.id!)
    else at.turns.push({ question: mark.question, answer: mark.answer })
  }
  return found
}

export const askedAbout = (docId: string, page: number, box: Box) =>
  markedOn(docId, page).find((a) => same(a.box, box))?.turns.slice(-SHOWN) ?? []

export const notesAt = (docId: string, page: number, box: Box) =>
  marksOf(docId).filter((m) => m.kind === 'note' && m.page === page && same(m.box, box))

/** Saved before it is shown: false means it is not saved, so the writer keeps their words. */
async function save(docId: string, mark: Mark) {
  const reply = await send(url(docId), 'POST', mark)
  if (!reply?.ok) return false
  const { id } = (await reply.json()) as { id: number }
  if (docId === book.docId) book.marks.push({ ...mark, id })
  changed()
  return true
}

/** An answer is already on screen, so its tag shows at once; offline it lasts for this visit. */
export function keepAnswer(docId: string, page: number, box: Box, turn: AskTurn) {
  const mark: Mark = { kind: 'ask', page, box, ...turn }
  if (docId === book.docId) book.marks.push(mark)
  changed()
  void send(url(docId), 'POST', mark)
}

/** `quote` is the text the note is about. */
export const addNote = (docId: string, page: number, box: Box, quote: string, text: string) =>
  save(docId, { kind: 'note', page, box, question: quote, answer: text })

export async function editNote(docId: string, id: number, text: string) {
  if (!(await send(url(docId, id), 'PATCH', { text }))?.ok) return false
  book.marks = book.marks.map((m) => (m.id === id ? { ...m, answer: text } : m))
  changed()
  return true
}

export async function removeNote(docId: string, id: number) {
  if (!(await send(url(docId, id), 'DELETE'))?.ok) return false
  book.marks = book.marks.filter((m) => m.id !== id)
  changed()
  return true
}
