// Fetches hard words for a page before the reader needs them, a few pages at a time.
import { recall, remember } from '../pageStore.ts'
import type { PageText } from '../roomSlots.ts'
import { api } from './api.ts'
import type { Core } from './core.ts'
import { createPageQueue } from './pageQueue.ts'

const AT_ONCE = 2
const TRIES = 3
const RETRY_MS = 5_000 // times the number of failures

type Term = { term: string; meaning: string }
type Job = { key: string; page: number; paragraphs: string[] }

export const pageKey = (docId: string, page: number) => `${docId}:${page}`

export function createWords({ store, switchedOff }: Core) {
  const taken = new Set<string>() // fetched or on the way
  const failures = new Map<string, number>()
  let queue = createPageQueue<Job>()
  let book = ''
  let running = 0

  function pump() {
    const { paused, unavailable } = store.get()
    while (!paused && !unavailable && running < AT_ONCE) {
      const job = queue.next()
      if (!job) return
      fetchWords(job)
    }
  }

  function fetchWords(job: Job) {
    taken.add(job.key)
    running++
    api
      .words({ paragraphs: job.paragraphs })
      .then(
        ({ words }) => add(job.key, words),
        (error) => {
          if (switchedOff(error)) return
          taken.delete(job.key)
          const failed = (failures.get(job.key) ?? 0) + 1
          failures.set(job.key, failed)
          if (failed >= TRIES) return
          const from = queue
          setTimeout(() => {
            from.add(job.page, job) // ignored if the reader has moved far away
            pump()
          }, failed * RETRY_MS)
        },
      )
      .finally(() => {
        running--
        pump()
      })
  }

  /** Adds words to a page, keeping one meaning for each. */
  function add(key: string, words: Term[]) {
    const known = store.get().words[key] ?? []
    const fresh = words.filter((w) => !known.some((k) => k.term.toLowerCase() === w.term.toLowerCase()))
    if (!fresh.length) return
    remember('meanings', key, [...known, ...fresh])
    store.set({ words: { ...store.get().words, [key]: [...known, ...fresh] } })
  }

  return {
    add,
    note({ docId, page, current, paragraphs }: PageText) {
      if (docId !== book) {
        book = docId
        queue = createPageQueue<Job>()
      }
      queue.focus(current)
      const key = pageKey(docId, page)
      if (!taken.has(key)) {
        const saved = recall<Term[]>('meanings', key)
        if (saved) {
          taken.add(key)
          add(key, saved)
        } else queue.add(page, { key, page, paragraphs })
      }
      pump()
    },
  }
}

export type Words = ReturnType<typeof createWords>
