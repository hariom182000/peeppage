// All companion state and side effects, independent of React.
import type { ReaderSnapshot } from '../contract.ts'
import { openMargin } from '../roomSlots.ts'
import { ApiFailure } from './api.ts'
import { createAssist } from './assist.ts'
import { createCheckin } from './checkin.ts'
import { createDifficulty } from './difficulty.ts'
import type { Core } from './core.ts'
import { createGate } from './gate.ts'
import { createHistory } from './history.ts'
import { createReadPages } from './readPages.ts'
import { cleanSelection, readingContext } from './passage.ts'
import { loadPrefs, savePrefs } from './prefs.ts'
import { createStore } from './store.ts'
import { emptyAssist, type Prefs, type State } from './types.ts'
import { createVoiceAnswer } from './voiceAnswer.ts'
import { createWords } from './words.ts'

export function createController() {
  const store = createStore<State>({ ...loadPrefs(), unavailable: false, reason: '', checkin: null, revisit: false, asking: false, words: {}, assist: emptyAssist })
  const history = createHistory()
  const core: Core = {
    store,
    history,
    reading: { snapshot: null, at: 0 },
    // Before the first interruption, count from session start.
    pacing: { lastInterruptAt: Date.now(), cooldownUntil: 0 },
    switchedOff,
  }
  const checkin = createCheckin(core)
  const words = createWords(core)
  const readPages = createReadPages()
  const assist = createAssist(core, words)
  const difficulty = createDifficulty(core)
  const gate = createGate(core, checkin, assist, difficulty)
  const answer = createVoiceAnswer(core, checkin)

  function reset() {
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
    dismissCheckin() {
      if (store.get().checkin?.phase === 'asking') history.respond('question', 'dismissed')
      checkin.dismiss()
    },
    startAnswer() {
      history.respond('question', 'helpful')
      void answer.start()
    },
    stopAnswer: answer.stop,
    dispose() {
      history.send()
      reset()
    },
    saveHistory: history.send,
    baseline: history.baseline,
    feedback: history.respond,

    setSnapshot(next: ReaderSnapshot | null) {
      if (next?.docId !== core.reading.snapshot?.docId) reset()
      if (next) {
        const revisit = readPages(next)
        if (revisit !== store.get().revisit) store.set({ revisit })
        // Skimming back over a page would distort the reader's pace.
        if (!revisit) history.note(next)
        difficulty.note(next)
        words.note(next)
      }
      Object.assign(core.reading, { snapshot: next, at: Date.now() })
    },

    setAsking(asking: boolean) {
      if (asking) checkin.pauseAudio()
      store.set({ asking })
    },

    /** A nudge the browser made by itself still counts as an interruption. */
    noteNudge: () => void (core.pacing.lastInterruptAt = Date.now()),

    tick() {
      checkin.expireUnanswered()
      gate.tick()
    },

    explain(selection?: string) {
      const { snapshot } = core.reading
      if (!snapshot || store.get().unavailable) return
      openMargin()
      void assist.load(readingContext(snapshot), cleanSelection(selection), true)
    },

    setPaused(paused: boolean) {
      if (paused) {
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
