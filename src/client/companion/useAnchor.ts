import { useMemo } from 'react'
import type { ReaderSnapshot } from '../contract.ts'
import type { Anchor } from './useBeside.ts'

/** The paragraph a card is about: the one being read when it appeared, not wherever the eyes go next. */
export function useAnchor(subject: unknown, snapshot: ReaderSnapshot | null): Anchor | undefined {
  return useMemo(
    () => (subject && snapshot ? { page: snapshot.page, box: snapshot.box } : undefined),
    // Deliberately only when the subject changes.
    [subject],
  )
}
