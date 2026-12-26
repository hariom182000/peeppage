import type { BookProgress } from '../../../shared/types.ts'
import { clamp } from '../session/pageScroll.ts'
import type { LocalBook } from '../storage/books.ts'

/** The local record, resumed from whichever of local and server progress is newer. */
export function resumeBook(local: LocalBook, server: BookProgress | null, pageCount: number): LocalBook {
  const newer = server && server.updatedAt > local.updatedAt ? server : local
  return {
    ...local,
    pageCount,
    lastPage: clamp(newer.lastPage, 1, pageCount),
    scrollRatio: clamp(newer.scrollRatio, 0, 1),
    secondsRead: Math.max(local.secondsRead, server?.secondsRead ?? 0),
  }
}
