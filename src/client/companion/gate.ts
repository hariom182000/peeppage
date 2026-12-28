// Watches for a moment to step in, and does what the rules say.
import type { AssistFlow } from './assist.ts'
import type { CheckinFlow } from './checkin.ts'
import { type Core, isVisible } from './core.ts'
import type { Difficulty } from './difficulty.ts'
import { sampleFor } from '../samples/samples.ts'
import { cleanSelection, readingContext } from './passage.ts'
import { TIMING, nextStep } from './schedule.ts'

export function createGate(core: Core, checkin: CheckinFlow, assist: AssistFlow, difficulty: Difficulty) {
  const { store, reading, pacing, history } = core
  const helped = new Set<string>() // paragraphs already offered help
  const askedAbout = new Map<string, number>() // when each sign last raised a question

  function tick() {
    const { snapshot } = reading
    if (!snapshot) return
    const { paused, unavailable } = store.get()
    const { msPerWord, ignored } = history.baseline()
    const step = nextStep({
      now: Date.now(),
      text: snapshot.activeBlock,
      snapshotAt: reading.at,
      visible: isVisible(),
      paused,
      unavailable,
      // Samples cost nothing to read: the model is called on them only when the reader asks.
      checkinActive: checkin.isActive() || store.get().asking || store.get().revisit || Boolean(sampleFor(snapshot.docId)),
      cooldownUntil: pacing.cooldownUntil,
      lastInterruptAt: pacing.lastInterruptAt,
      signals: { ...snapshot.signals, usualMsPerWord: msPerWord },
      hard: difficulty.hard(snapshot),
      ignoresHelp: ignored.help,
    })
    if (!step) return

    if (step.action === 'left_panel_assist' && (assist.isBusy() || helped.has(snapshot.activeBlock))) return
    const asked = askedAbout.get(step.reason) ?? -Infinity
    if (step.action === 'voice_check_in' && Date.now() - asked < TIMING.sameSignMs) return
    askedAbout.set(step.reason, Date.now())
    console.info('[gate]', step.action, step.reason, snapshot.signals)
    pacing.lastInterruptAt = Date.now()
    store.set({ reason: step.reason })
    if (step.action === 'voice_check_in') return void checkin.start(readingContext(snapshot))

    helped.add(snapshot.activeBlock)
    pacing.cooldownUntil = Date.now() + TIMING.afterAssistMs
    // A finished check-in card would otherwise push the new cards out of view.
    if (store.get().checkin?.phase === 'done') checkin.close()
    void assist.load(readingContext(snapshot), cleanSelection(snapshot.selection), false)
  }

  return { tick }
}
