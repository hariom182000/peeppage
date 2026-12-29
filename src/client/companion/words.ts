// The hard words of each page, with one meaning kept for each.
import { pageKey, remember } from '../pageStore.ts'
import type { Word } from '../../shared/types.ts'
import type { Core } from './core.ts'

export { pageKey }

export function createWords({ store }: Core) {
  return {
    add(key: string, words: Word[]) {
      const known = store.get().words[key] ?? []
      const seen = new Set(known.map((w) => w.term.toLowerCase()))
      const fresh = words.filter((w) => !seen.has(w.term.toLowerCase()) && seen.add(w.term.toLowerCase()))
      if (!fresh.length) return
      remember('meanings', key, [...known, ...fresh])
      store.set({ words: { ...store.get().words, [key]: [...known, ...fresh] } })
    },
  }
}

export type Words = ReturnType<typeof createWords>
