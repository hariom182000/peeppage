// Asks the server whether now is a good moment to step in, and does what it says.
import type { TriggerAction } from '../../shared/types.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { api } from './api.ts'
import type { AssistFlow } from './assist.ts'
import type { CheckinFlow } from './checkin.ts'
import { type Core, isVisible } from './core.ts'
import { createJobSlot } from './job.ts'
import { cleanSelection, readingContext } from './passage.ts'
import { TIMING, shouldAskGate } from './schedule.ts'

export function createGate(core: Core, checkin: CheckinFlow, assist: AssistFlow) {
  const { store, reading, pacing, switchedOff } = core
  const jobs = createJobSlot()
  let lastRequestAt = 0
  let failures = 0

  function act(action: TriggerAction, askedPage: number) {
    // The reader may have moved on, paused or left while we waited.
    const latest = reading.snapshot
    if (!latest || latest.page !== askedPage || store.get().paused || !isVisible()) return
    if (action === 'voice_check_in') {
      pacing.lastInterruptAt = Date.now()
      void checkin.start(readingContext(latest))
    } else if (action === 'left_panel_assist' && !assist.isBusy()) {
      pacing.lastInterruptAt = Date.now()
      pacing.cooldownUntil = Date.now() + TIMING.afterAssistMs
      // A finished check-in card would otherwise push the new cards out of view.
      if (store.get().checkin?.phase === 'done') checkin.close()
      void assist.load(readingContext(latest), cleanSelection(latest.selection), false)
    }
  }

  async function ask({ signals, page, activeBlock }: ReaderSnapshot) {
    const job = jobs.start()
    lastRequestAt = Date.now()
    try {
      const msSinceLastInterrupt = Date.now() - pacing.lastInterruptAt
      const request = { signals: { ...signals, msSinceLastInterrupt }, page, activeBlock }
      const reply = await api.gate(request, job.signal)
      if (job.isStale()) return
      job.finish()
      failures = 0
      act(reply.action, page)
    } catch (error) {
      if (job.isStale()) return
      job.finish()
      if (!switchedOff(error)) failures += 1
    }
  }

  function tick() {
    const { snapshot } = reading
    if (!snapshot) return
    const { paused, unavailable } = store.get()
    const ready = shouldAskGate({
      now: Date.now(),
      hasText: snapshot.activeBlock.trim() !== '',
      snapshotAt: reading.at,
      visible: isVisible(),
      paused,
      unavailable,
      checkinActive: checkin.isActive(),
      inFlight: jobs.isBusy(),
      cooldownUntil: pacing.cooldownUntil,
      lastRequestAt,
      failures,
      signals: snapshot.signals,
    })
    if (ready) void ask(snapshot)
  }

  return { tick, cancel: jobs.cancel }
}
