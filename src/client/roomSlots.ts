// The places outside the reading room's own code that reach into it.
import { createContext } from 'react'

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
