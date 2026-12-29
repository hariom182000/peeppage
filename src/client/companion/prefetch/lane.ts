// One feature's look-ahead: what it has, what it is waiting for, and its own requests in flight.
import { pageKey, recall, remember } from '../../pageStore.ts'
import type { PageText } from '../../roomSlots.ts'
import type { Core } from '../core.ts'
import { createPageQueue } from './pageQueue.ts'
import type { PageFeature } from './types.ts'

const TRIES = 3
const RETRY_MS = 5_000 // times the number of failures

type Job = { key: string; page: number; paragraphs: string[] }

export function createLane<T>({ store, switchedOff }: Pick<Core, 'store' | 'switchedOff'>, feature: PageFeature<T>, retryMs = RETRY_MS) {
  const { kind, ahead, atOnce } = feature
  const taken = new Set<string>() // already here, on the way, waiting to retry, or given up on
  const failures = new Map<string, number>()
  let queue = createPageQueue<Job>(ahead)
  let book = ''
  let running = 0

  function pump() {
    const { paused, unavailable } = store.get()
    while (!paused && !unavailable && running < atOnce) {
      const job = queue.next()
      if (!job) return
      void run(job)
    }
  }

  async function run(job: Job) {
    taken.add(job.key)
    running++
    try {
      const found = await feature.fetch(job.paragraphs)
      // Nothing found is not kept, so a later visit may try again.
      if (found === null) return
      remember(kind, job.key, found)
      feature.use(job.key, found, job.paragraphs)
    } catch (error) {
      if (!switchedOff(error)) retry(job)
    } finally {
      running--
      pump()
    }
  }

  function retry(job: Job) {
    const failed = (failures.get(job.key) ?? 0) + 1
    failures.set(job.key, failed)
    if (failed >= TRIES) return
    const from = queue
    setTimeout(() => {
      taken.delete(job.key)
      from.add(job.page, job) // ignored if the reader has moved far away
      pump()
    }, failed * retryMs)
  }

  return {
    note({ docId, page, current, paragraphs }: PageText) {
      if (docId !== book) {
        book = docId
        queue = createPageQueue<Job>(ahead)
      }
      queue.focus(current)
      const key = pageKey(docId, page)
      if (!taken.has(key)) {
        const saved = recall<T>(kind, key)
        if (saved) {
          taken.add(key)
          feature.use(key, saved, paragraphs)
        } else queue.add(page, { key, page, paragraphs })
      }
      pump()
    },
    /** Picks up what queued while the companion was paused. */
    resume: pump,
  }
}

export type Lane = ReturnType<typeof createLane>
