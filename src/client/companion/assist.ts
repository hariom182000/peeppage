// Definitions and connections shown beside the page.
import type { ReadingContext } from '../../shared/types.ts'
import { api } from './api.ts'
import type { Core } from './core.ts'
import { createJobSlot } from './job.ts'
import { type Assist, emptyAssist } from './types.ts'

export function createAssist({ store, switchedOff }: Core) {
  const jobs = createJobSlot()
  const update = (patch: Partial<Assist>) => store.set({ assist: { ...store.get().assist, ...patch } })

  async function load(context: ReadingContext, selection: string, manual: boolean) {
    const job = jobs.start()
    update({ loading: true, notice: '' })
    try {
      const reply = await api.assist(selection ? { ...context, selection } : context, job.signal)
      if (job.isStale()) return
      job.finish()
      const result = {
        page: context.page,
        definitions: reply.definitions,
        connections: reply.connections.filter((c) => c.page <= context.page), // spoiler guard
      }
      const empty = result.definitions.length === 0 && result.connections.length === 0
      // An unprompted empty answer shouldn't wipe cards the reader is using.
      if (empty && !manual) update({ loading: false })
      else update({ loading: false, result, notice: empty ? 'Nothing to add for this passage.' : '' })
    } catch (error) {
      if (job.isStale() || switchedOff(error)) return
      job.finish()
      update({ loading: false, notice: manual ? "Couldn't load that. Try again." : '' })
    }
  }

  return {
    load,
    isBusy: jobs.isBusy,
    reset() {
      jobs.cancel()
      store.set({ assist: emptyAssist })
    },
  }
}

export type AssistFlow = ReturnType<typeof createAssist>
