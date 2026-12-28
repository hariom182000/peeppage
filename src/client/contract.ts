// Boundary between the reader (PDF + attention tracking) and the companion (AI UI).
import type { AttentionSignals, ReadingContext } from '../shared/types.ts'

export type Box = { left: number; top: number; right: number; bottom: number }

export type ReaderSnapshot = ReadingContext & {
  docId: string
  block: number // which paragraph of the page
  box: Box // where it sits, as fractions of the page
  screenWords: number // words visible without scrolling
  sweeps: number // line-like eye movements in the last 10s; experimental
  pageBlocks: string[] // the page's paragraphs, shortened, for rating how hard they are
  ahead: { page: number; paragraphs: string[] }[] // this page and the next two, for loading early
  signals: AttentionSignals
  selection?: string // text the user highlighted, if any
}
