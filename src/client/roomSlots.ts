// The places outside the reading room's own code that reach into it.
import { createContext } from 'react'
import type { ReadingContext } from '../shared/types.ts'
import type { Box } from './contract.ts'

/** Where the open book puts its zoom buttons in the header. */
export const ToolsSlot = createContext<HTMLElement | null>(null)

const ASK = 'peeppage:ask'
/** Opens the question card. */
export const openAsk = () => dispatchEvent(new Event(ASK))
export function onOpenAsk(open: () => void) {
  addEventListener(ASK, open)
  return () => removeEventListener(ASK, open)
}

const OPEN_MARGIN = 'peeppage:open-margin'
/** Shows the margin when there is something there the reader asked for. */
export const openMargin = () => dispatchEvent(new Event(OPEN_MARGIN))
export function onOpenMargin(open: () => void) {
  addEventListener(OPEN_MARGIN, open)
  return () => removeEventListener(OPEN_MARGIN, open)
}

/** A paragraph of the open book, ready to be asked about. */
export type Passage = ReadingContext & { box: Box }

let pick: ((clientY: number) => Promise<Passage | null>) | null = null
export const passageAt = async (clientY: number) => (await pick?.(clientY)) ?? null
/** The open book answers "which paragraph is level with this point?" until the returned stop. */
export function providePassages(provider: NonNullable<typeof pick>) {
  pick = provider
  return () => {
    if (pick === provider) pick = null
  }
}

/** The text of the pages in view and just ahead, announced as soon as the reader gets near them. */
export const PAGES_AHEAD = 3 // the furthest anything may be fetched beyond the page in view
export type PageText = { docId: string; page: number; current: number; paragraphs: string[] } // current: in view

const PAGE_NEAR = 'peeppage:page-near'
export const announcePage = (detail: PageText) => dispatchEvent(new CustomEvent(PAGE_NEAR, { detail }))
export function onPageNear(hear: (page: PageText) => void) {
  const listener = (e: Event) => hear((e as CustomEvent<PageText>).detail)
  addEventListener(PAGE_NEAR, listener)
  return () => removeEventListener(PAGE_NEAR, listener)
}

/** Said when the reader looks back at the page, so nothing counts the time they were away. */
export const BACK = 'peeppage:back'
export const announceBack = () => dispatchEvent(new Event(BACK))

/** Said when what a page shows at its corner has changed: just read, or found to be dense. */
export const PAGE_MARKS = 'peeppage:page-marks'
export const announcePageMarks = () => dispatchEvent(new Event(PAGE_MARKS))

/** A tag on the page was tapped: show what was asked about that paragraph. */
export type SavedSpot = { clientY: number }

const SAVED = 'peeppage:open-saved'
export const openSaved = (detail: SavedSpot) => dispatchEvent(new CustomEvent(SAVED, { detail }))
export function onOpenSaved(open: (spot: SavedSpot) => void) {
  const listener = (e: Event) => open((e as CustomEvent<SavedSpot>).detail)
  addEventListener(SAVED, listener)
  return () => removeEventListener(SAVED, listener)
}

/** Opens a paragraph's note card; with a `quote`, ready to write a new one. */
export type NotesRequest = { page: number; box: Box; quote?: string }

const NOTES = 'peeppage:notes'
export const openNotes = (detail: NotesRequest) => dispatchEvent(new CustomEvent(NOTES, { detail }))
export function onOpenNotes(open: (request: NotesRequest) => void) {
  const listener = (e: Event) => open((e as CustomEvent<NotesRequest>).detail)
  addEventListener(NOTES, listener)
  return () => removeEventListener(NOTES, listener)
}

const WRITING = 'peeppage:writing'
export const announceWriting = (writing: boolean) => dispatchEvent(new CustomEvent(WRITING, { detail: writing }))
export function onWriting(hear: (writing: boolean) => void) {
  const listener = (e: Event) => hear((e as CustomEvent<boolean>).detail)
  addEventListener(WRITING, listener)
  return () => removeEventListener(WRITING, listener)
}

/** The selected text has been dealt with: clear it from the page and from what help is offered on. */
const DROP = 'peeppage:drop-selection'
export const dropSelection = () => dispatchEvent(new Event(DROP))
export function onDropSelection(drop: () => void) {
  addEventListener(DROP, drop)
  return () => removeEventListener(DROP, drop)
}
