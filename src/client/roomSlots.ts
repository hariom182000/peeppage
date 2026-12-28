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

/** Said when a page has just been counted as read. */
export const READ = 'peeppage:read'
export const announceRead = () => dispatchEvent(new Event(READ))
