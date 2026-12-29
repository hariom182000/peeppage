// Definitions and connections shown beside the page.
import type { ReadingContext } from '../../shared/types.ts'
import { api } from './api.ts'
import type { Core } from './core.ts'
import { createJobSlot } from './job.ts'
import { type Assist, emptyAssist } from './types.ts'
import { pageKey, type Words } from './words.ts'

export function createAssist({ store, reading, switchedOff }: Core, words: Words) {
  const jobs = createJobSlot()
  const update = (patch: Partial<Assist>) => store.set({ assist: { ...store.get().assist, ...patch } })

  async function load(context: ReadingContext, selection: string, manual: boolean) {
    const job = jobs.start()
    update({ loading: true, notice: '' })
    try {
      const reply = await api.assist(selection ? { ...context, selection } : context, job.signal)
      if (job.isStale()) return
      job.finish()
      // Meanings belong on the page, under the words themselves.
      const { snapshot } = reading
      if (snapshot) words.add(pageKey(snapshot.docId, context.page), reply.definitions)
      const result = {
        page: context.page,
        unprompted: !manual,
        selection,
        definitions: reply.definitions,
        connections: reply.connections.filter((c) => c.page <= context.page), // spoiler guard
      }
      const empty = result.definitions.length === 0 && result.connections.length === 0
      // An unprompted empty answer shouldn't wipe cards the reader is using.
      if (empty && !manual) update({ loading: false, stuck: store.get().assist.stuck + 1 }) // offer Ask instead
      else {
        const marked = !selection && !result.connections.length && !empty
        const notice = empty ? 'Nothing to add for this passage.' : marked ? 'Hard words are underlined on the page.' : ''
        update({ loading: false, result, notice })
      }
    } catch (error) {
      if (job.isStale() || switchedOff(error)) return
      job.finish()
      update({ loading: false, notice: manual ? "Couldn't load that. Try again." : '' })
    }
  }

  return {
    load,
    isBusy: jobs.isBusy,
    /** Asks "stuck on this part?" without calling any model. */
    offer: () => update({ stuck: store.get().assist.stuck + 1 }),
    /** What was said about one page does not stay once the reader is on another. */
    leavePage(page: number) {
      const { result, loading, notice, stuck } = store.get().assist
      if (result ? result.page === page : !loading && !notice) return
      jobs.cancel()
      store.set({ assist: { ...emptyAssist, stuck } })
    },
    reset() {
      jobs.cancel()
      store.set({ assist: emptyAssist })
    },
  }
}

export type AssistFlow = ReturnType<typeof createAssist>
