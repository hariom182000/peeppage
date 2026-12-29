// What is prepared about each page before it is reached: hard words, questions to ask, one to recall.
import { pageKey, recall } from '../pageStore.ts'
import { PAGES_AHEAD } from '../roomSlots.ts'
import type { PageNotes, Word } from '../../shared/types.ts'
import { api } from './api.ts'
import type { PageFeature } from './prefetch/types.ts'
import type { Words } from './words.ts'

const SUGGESTED = 2

export function createNotes(words: Words) {
  const pages = new Map<string, PageNotes & { paragraphs: string[] }>()

  const feature: PageFeature<PageNotes> = {
    kind: 'notes',
    ahead: PAGES_AHEAD,
    atOnce: 2,
    fetch: async (paragraphs) => {
      const notes = await api.notes({ paragraphs })
      return notes.words.length || notes.questions.length ? notes : null
    },
    use: (key, notes, paragraphs) => {
      pages.set(key, { ...notes, paragraphs })
      // Meanings looked up by hand earlier come back with the page's own.
      words.add(key, [...(recall<Word[]>('meanings', key) ?? []), ...notes.words])
    },
  }

  return {
    feature,
    recallQuestion: (key: string) => pages.get(key)?.recall ?? '',
    /** Questions about this paragraph, then about those just above it. Never about what is further down. */
    suggestions(docId: string, page: number, paragraph: string): string[] {
      const notes = pages.get(pageKey(docId, page))
      const at = notes?.paragraphs.indexOf(paragraph.slice(0, 600)) ?? -1
      if (!notes || at < 0) return []
      return notes.questions
        .filter((q) => q.paragraph <= at)
        .sort((a, b) => b.paragraph - a.paragraph)
        .slice(0, SUGGESTED)
        .map((q) => q.text)
    },
  }
}

export type Notes = ReturnType<typeof createNotes>
