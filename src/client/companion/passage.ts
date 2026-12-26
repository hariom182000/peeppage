import type { ReadingContext } from '../../shared/types.ts'
import type { ReaderSnapshot } from '../contract.ts'

const MAX_SELECTION = 200

export const cleanSelection = (text: string | undefined) => (text ?? '').trim().slice(0, MAX_SELECTION)

// Send only what the contract allows: nothing else from the snapshot leaves the browser.
export const readingContext = ({ page, activeBlock, priorText }: ReaderSnapshot): ReadingContext => ({
  page,
  activeBlock,
  priorText,
})
