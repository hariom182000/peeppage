// Boundary between the reader (PDF + attention tracking) and the companion (AI UI).
import type { AttentionSignals, ReadingContext } from '../shared/types.ts'

export type ReaderSnapshot = ReadingContext & {
  docId: string
  signals: AttentionSignals
  selection?: string // text the user highlighted, if any
}
