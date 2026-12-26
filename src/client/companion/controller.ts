// All companion state and side effects, independent of React.
import type { ReaderSnapshot } from '../contract.ts'
import { ApiFailure } from './api.ts'
import { createAssist } from './assist.ts'
import { createCheckin } from './checkin.ts'
import type { Core } from './core.ts'
import { createGate } from './gate.ts'
import { cleanSelection, readingContext } from './passage.ts'
import { loadPrefs, savePrefs } from './prefs.ts'
import { createStore } from './store.ts'
import { emptyAssist, type Prefs, type State } from './types.ts'
import { createVoiceAnswer } from './voiceAnswer.ts'

export function createController() {
  const store = createStore<State>({ ...loadPrefs(), unavailable: false, checkin: null, assist: emptyAssist })
  const core: Core = {
    store,
    reading: { snapshot: null, at: 0 },
    // Before the first interruption, count from session start.
    pacing: { lastInterruptAt: Date.now(), cooldownUntil: 0 },
    switchedOff,
  }
  const checkin = createCheckin(core)
  const assist = createAssist(core)
  const gate = createGate(core, checkin, assist)
  const answer = createVoiceAnswer(core, checkin)

  function reset() {
    gate.cancel()
    assist.reset()
    checkin.close()
  }

  function switchedOff(error: unknown) {
    if (!(error instanceof ApiFailure && error.status === 503)) return false
    reset()
    store.set({ unavailable: true })
    return true
  }

  function setPrefs(patch: Partial<Prefs>) {
    store.set(patch)
    const { paused, muted } = store.get()
    savePrefs({ paused, muted })
  }

  return {
    getState: store.get,
    subscribe: store.subscribe,
    playQuestion: checkin.play,
    dismissCheckin: checkin.dismiss,
    startAnswer: answer.start,
    stopAnswer: answer.stop,
    dispose: reset,

    setSnapshot(next: ReaderSnapshot | null) {
      if (next?.docId !== core.reading.snapshot?.docId) reset()
      Object.assign(core.reading, { snapshot: next, at: Date.now() })
    },

    tick() {
      checkin.expireUnanswered()
      gate.tick()
    },

    explain(selection?: string) {
      const { snapshot } = core.reading
      if (!snapshot || store.get().unavailable) return
      void assist.load(readingContext(snapshot), cleanSelection(selection), true)
    },

    setPaused(paused: boolean) {
      if (paused) {
        gate.cancel()
        if (checkin.isActive()) checkin.close()
      }
      setPrefs({ paused })
    },

    setMuted(muted: boolean) {
      if (muted) checkin.pauseAudio()
      setPrefs({ muted })
    },
  }
}

export type Controller = ReturnType<typeof createController>
