import type { ReadingContext } from '../../../shared/types.ts'
import type { fence } from './fence.ts'
import { upToPage } from './pages.ts'

/** The fenced book text shared by every prompt; keeps the most recent `maxChars` already read. */
export function passages(f: ReturnType<typeof fence>, context: ReadingContext, maxChars: number) {
  const read = upToPage(context.priorText, context.page).slice(-maxChars)
  return `${f.wrap('read-so-far', read)}\n\n${f.wrap('current-paragraph', context.activeBlock)}`
}
