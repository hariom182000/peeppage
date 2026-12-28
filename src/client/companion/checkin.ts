// The life of a check-in card: ask a question, play it, and close it.
import type { ReadingContext } from '../../shared/types.ts'
import { api } from './api.ts'
import { type Core, isVisible } from './core.ts'
import { createJobSlot, type Job } from './job.ts'
import { TIMING } from './schedule.ts'
import { audioClip, deviceClip, hasDeviceVoice, silence, takeVoiceTurn, type Clip } from './voice.ts'
import type { Checkin } from './types.ts'

export type CheckinSession = {
  job: Job // aborting it also releases the microphone
  context: ReadingContext
  audio: Clip | null
  askingSince: number
  stopRecording?: () => void
}

const newCheckin: Checkin = {
  phase: 'loading', question: '', hasAudio: false, needsPlay: false, notice: '', transcript: '', feedback: '',
}

export function createCheckin({ store, pacing, switchedOff }: Core) {
  const jobs = createJobSlot()
  let session: CheckinSession | null = null

  const isActive = () => {
    const { checkin } = store.get()
    return checkin !== null && checkin.phase !== 'done'
  }

  function update(patch: Partial<Checkin>) {
    const { checkin } = store.get()
    if (checkin) store.set({ checkin: { ...checkin, ...patch } })
  }

  const pauseAudio = silence

  function play() {
    const current = session
    if (!current?.audio) return
    const settle = (needsPlay: boolean) => {
      if (!current.job.isStale()) update({ needsPlay })
    }
    current.audio.play().then(
      () => settle(false),
      () => settle(true),
    )
  }

  function close() {
    jobs.cancel()
    pauseAudio()
    session = null
    store.set({ checkin: null })
  }

  async function start(context: ReadingContext) {
    close()
    const current: CheckinSession = { job: jobs.start(), context, audio: null, askingSince: 0 }
    session = current
    store.set({ checkin: newCheckin })
    try {
      // An English book is read out by the device; the server speaks only for Indian scripts.
      const onDevice = hasDeviceVoice() && !/[\u0900-\u0D7F]/.test(context.activeBlock)
      const reply = await api.question({ ...context, voice: !store.get().muted && !onDevice }, current.job.signal)
      if (current.job.isStale()) return
      const { question, audioBase64, audioMime } = reply
      current.audio = audioBase64 ? audioClip(audioBase64, audioMime) : onDevice ? deviceClip(question) : null
      const hasAudio = current.audio !== null
      const autoplay = hasAudio && !store.get().muted && isVisible() && takeVoiceTurn(question)
      current.askingSince = Date.now()
      update({ phase: 'asking', question, hasAudio, needsPlay: hasAudio && !autoplay })
      if (autoplay) play()
    } catch (error) {
      if (current.job.isStale() || switchedOff(error)) return
      close()
      pacing.cooldownUntil = Date.now() + TIMING.afterAssistMs
    }
  }

  return {
    start,
    close,
    play,
    pauseAudio,
    update,
    isActive,
    current: () => session,

    // Back to the open question, explaining what went wrong.
    retry(current: CheckinSession, notice: string) {
      current.askingSince = Date.now()
      update({ phase: 'asking', notice })
    },

    // "Not now" while a question is open, "Close" once it is answered.
    dismiss() {
      if (!store.get().checkin) return
      if (isActive()) pacing.cooldownUntil = Date.now() + TIMING.afterNotNowMs
      pacing.lastInterruptAt = Date.now()
      close()
    },

    expireUnanswered() {
      if (store.get().checkin?.phase !== 'asking' || !session || !isVisible()) return
      if (Date.now() - session.askingSince <= TIMING.unansweredMs) return
      close()
      pacing.cooldownUntil = Date.now() + TIMING.afterNotNowMs
    },
  }
}

export type CheckinFlow = ReturnType<typeof createCheckin>
