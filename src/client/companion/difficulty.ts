// Learns how hard each page's paragraphs are when it opens, so no nudge ever waits on a model.
import { recall, remember } from '../pageStore.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { api } from './api.ts'
import type { Core } from './core.ts'

export function createDifficulty({ store, switchedOff }: Core) {
  const pages = new Map<string, number[]>()
  const key = ({ docId, page }: ReaderSnapshot) => `${docId}:${page}`

  return {
    note(snapshot: ReaderSnapshot) {
      const { paused, unavailable } = store.get()
      if (pages.has(key(snapshot)) || !snapshot.pageBlocks.length) return
      const saved = recall<number[]>('hard', key(snapshot))
      if (saved) return void pages.set(key(snapshot), saved)
      if (paused || unavailable) return
      pages.set(key(snapshot), []) // asked once; a failure just leaves the page unrated
      api.difficulty({ paragraphs: snapshot.pageBlocks }).then(
        ({ hard }) => {
          remember('hard', key(snapshot), hard)
          pages.set(key(snapshot), hard)
        },
        (error) => void switchedOff(error),
      )
    },
    hard: (snapshot: ReaderSnapshot): number | undefined => pages.get(key(snapshot))?.[snapshot.block],
    /** The page as a whole, once rated. */
    pageHard(snapshot: ReaderSnapshot): number | undefined {
      const rated = pages.get(key(snapshot))
      return rated?.length ? rated.reduce((sum, h) => sum + h, 0) / rated.length : undefined
    },
  }
}

export type Difficulty = ReturnType<typeof createDifficulty>
