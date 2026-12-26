import type { AssistResponse } from '../../shared/types.ts'

export type CheckinPhase = 'loading' | 'asking' | 'opening_mic' | 'recording' | 'sending' | 'done'

export type Checkin = {
  phase: CheckinPhase
  question: string
  hasAudio: boolean
  needsPlay: boolean // autoplay was blocked or skipped
  notice: string
  transcript: string
  feedback: string
}

export type Assist = {
  loading: boolean
  result: (AssistResponse & { page: number }) | null
  notice: string
}

export type Prefs = { paused: boolean; muted: boolean }

export type State = Prefs & {
  unavailable: boolean // server has no AI key
  checkin: Checkin | null
  assist: Assist
}

export const emptyAssist: Assist = { loading: false, result: null, notice: '' }
