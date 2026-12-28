// Records the spoken answer to a check-in and sends it for feedback.
import { openMargin } from '../roomSlots.ts'
import type { CheckinFlow, CheckinSession } from './checkin.ts'
import { ApiFailure, api } from './api.ts'
import type { Core } from './core.ts'
import { startRecording } from './recorder.ts'
import { TIMING } from './schedule.ts'

export function createVoiceAnswer({ store, pacing, switchedOff }: Core, checkin: CheckinFlow) {
  async function send(current: CheckinSession, audio: Blob) {
    const question = store.get().checkin?.question
    if (current.job.isStale() || question === undefined) return
    if (audio.size === 0) return checkin.retry(current, 'Nothing was recorded. Try again?')
    checkin.update({ phase: 'sending', notice: '' })
    try {
      const reply = await api.answer(audio, { ...current.context, question }, current.job.signal)
      if (current.job.isStale()) return
      pacing.cooldownUntil = Date.now() + TIMING.afterCheckinMs
      pacing.lastInterruptAt = Date.now()
      checkin.update({ phase: 'done', transcript: reply.transcript, feedback: reply.feedback })
      openMargin() // the reply is read there
    } catch (error) {
      if (current.job.isStale() || switchedOff(error)) return
      const spent = error instanceof ApiFailure && error.status === 429
      checkin.retry(current, spent ? 'No more voice answers for now.' : "Couldn't send your answer. Try again?")
    }
  }

  async function start() {
    const current = checkin.current()
    if (!current || store.get().checkin?.phase !== 'asking') return
    checkin.pauseAudio() // don't record the question
    checkin.update({ phase: 'opening_mic', notice: '' })
    const fail = (notice: string) => {
      if (!current.job.isStale()) checkin.retry(current, notice)
    }
    try {
      const stop = await startRecording({
        signal: current.job.signal,
        onDone: (audio) => void send(current, audio),
        onError: () => fail('Recording stopped unexpectedly. Try again?'),
      })
      if (current.job.isStale()) return
      current.stopRecording = stop
      checkin.update({ phase: 'recording' })
    } catch {
      fail("Couldn't use the microphone. Check the browser's permission, or choose Not now.")
    }
  }

  return { start, stop: () => checkin.current()?.stopRecording?.() }
}
