// How hard each paragraph is, learnt before its page is reached, so no nudge ever waits on a model.
import { pageKey, remember } from '../pageStore.ts'
import { announcePageMarks, PAGES_AHEAD } from '../roomSlots.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { api } from './api.ts'
import type { PageFeature } from './prefetch/types.ts'
import { denseMinutes, isDense } from './schedule.ts'

const average = (all: number[] | undefined) => (all?.length ? all.reduce((sum, h) => sum + h, 0) / all.length : undefined)

export function createDifficulty() {
  const pages = new Map<string, number[]>()
  const rated = ({ docId, page }: ReaderSnapshot) => pages.get(pageKey(docId, page))

  const feature: PageFeature<number[]> = {
    kind: 'hard',
    ahead: PAGES_AHEAD,
    atOnce: 1,
    fetch: (paragraphs) => api.difficulty({ paragraphs }).then(({ hard }) => (hard.length ? hard : null)),
    use: (key, hard, paragraphs) => {
      pages.set(key, hard)
      const minutes = denseMinutes(paragraphs, average(hard))
      if (!minutes) return
      remember('dense', key, minutes) // the page itself shows a heads-up
      announcePageMarks()
    },
  }

  return {
    feature,
    hard: (snapshot: ReaderSnapshot): number | undefined => rated(snapshot)?.[snapshot.block],
    /** The page as a whole, once rated. */
    pageHard: (snapshot: ReaderSnapshot) => average(rated(snapshot)),
    dense: (key: string) => isDense(average(pages.get(key))),
  }
}

export type Difficulty = ReturnType<typeof createDifficulty>
