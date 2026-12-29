import type { AssistResponse, Word } from '../../shared/types.ts'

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
  result: (AssistResponse & { page: number; unprompted: boolean; selection: string }) | null
  notice: string
  stuck: number // counts times help was offered and there was nothing to define
}

export type Prefs = { paused: boolean; muted: boolean }

export type State = Prefs & {
  unavailable: boolean // server has no AI key
  reason: string // why the gate last stepped in
  checkin: Checkin | null
  revisit: boolean // on a page already read: nothing speaks up unasked
  asking: boolean // the reader's own question is open; nothing else interrupts
  recall: { docId: string; page: number; question: string } | null // about the page just finished
  writing: boolean // a note is being written
  words: Record<string, Word[]> // hard words, by book and page
  assist: Assist
}

export const emptyAssist: Assist = { loading: false, result: null, notice: '', stuck: 0 }
