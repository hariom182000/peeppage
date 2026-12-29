// A page is read once it has had the time it needs and the reader has moved on past it.
// Coming back to a read page is quiet.
import { pageKey, recall, remember } from '../pageStore.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { announcePageMarks } from '../roomSlots.ts'
import { readNeedMs } from './schedule.ts'

const MAX_STEP_MS = 4_000 // a longer gap between snapshots was not reading

type Pace = { msPerWord: number; hard: number | undefined }

export function createReadPages(finished: (docId: string, page: number) => void) {
  const spent = new Map<string, number>() // adds up over visits
  let on: { docId: string; page: number; need: number } | null = null
  let seenAt = 0

  /** True when the page the reader is on has been read before. */
  return function note({ docId, page, pageBlocks }: ReaderSnapshot, { msPerWord, hard }: Pace): boolean {
    const now = performance.now()
    const before = on && pageKey(on.docId, on.page)
    if (on && before) spent.set(before, (spent.get(before) ?? 0) + Math.min(now - seenAt, MAX_STEP_MS))
    seenAt = now
    const passed = on && on.docId === docId && page > on.page
    if (passed && spent.get(before!)! >= on!.need && !recall('finished', before!)) {
      remember('finished', before!, true)
      announcePageMarks()
      finished(docId, on!.page)
    }
    const words = pageBlocks.join(' ').split(/\s+/).length
    on = { docId, page, need: readNeedMs(words, msPerWord, hard) }
    return recall<boolean>('finished', pageKey(docId, page)) === true
  }
}
