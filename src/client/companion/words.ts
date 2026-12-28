// Fetches hard words for this page and the next two, so they are there when the reader arrives.
import { recall, remember } from '../pageStore.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { ApiFailure, api } from './api.ts'
import type { Core } from './core.ts'

const RETRY_MS = 30_000

export const pageKey = (docId: string, page: number) => `${docId}:${page}`

export function createWords({ store, switchedOff }: Core) {
  const asked = new Set<string>()

  function load(key: string, paragraphs: string[]) {
    asked.add(key)
    api.words({ paragraphs }).then(
      ({ words }) => {
        remember('words', key, []) // even a page with no hard words is not asked about again
        add(key, words)
      },
      (error) => {
        // Out of allowance stays out; anything else is worth another try later.
        if (!switchedOff(error) && !(error instanceof ApiFailure && error.status === 429)) {
          setTimeout(() => asked.delete(key), RETRY_MS)
        }
      },
    )
  }

  /** Adds words to a page, keeping one meaning for each. */
  function add(key: string, words: { term: string; meaning: string }[]) {
    const known = store.get().words[key] ?? []
    const fresh = words.filter((w) => !known.some((k) => k.term.toLowerCase() === w.term.toLowerCase()))
    if (!fresh.length) return
    remember('words', key, [...known, ...fresh])
    store.set({ words: { ...store.get().words, [key]: [...known, ...fresh] } })
  }

  return {
    add,
    note({ docId, ahead }: ReaderSnapshot) {
      const { paused, unavailable } = store.get()
      for (const { page, paragraphs } of ahead) {
        const key = pageKey(docId, page)
        if (!paragraphs.length || asked.has(key)) continue
        const saved = recall<{ term: string; meaning: string }[]>('words', key)
        if (saved) {
          asked.add(key)
          add(key, saved)
        } else if (!paused && !unavailable) load(key, paragraphs)
      }
    },
  }
}

export type Words = ReturnType<typeof createWords>
