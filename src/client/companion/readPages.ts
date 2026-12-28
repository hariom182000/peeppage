// A page is read once the reader has spent a while on it and moved on. Coming back to it is quiet.
import { recall, remember } from '../pageStore.ts'
import type { ReaderSnapshot } from '../contract.ts'

const READ_AFTER_MS = 15_000
const MAX_STEP_MS = 4_000 // a longer gap between snapshots was not reading

export function createReadPages() {
  let on = ''
  let spent = 0
  let seenAt = 0

  /** True when this page was already read before the reader arrived on it. */
  return function note({ docId, page }: ReaderSnapshot): boolean {
    const key = `${docId}:${page}`
    const now = performance.now()
    if (on) spent += Math.min(now - seenAt, MAX_STEP_MS)
    seenAt = now
    if (key !== on) {
      if (on && spent >= READ_AFTER_MS) remember('read', on, true)
      on = key
      spent = 0
    }
    return recall<boolean>('read', key) === true
  }
}
