// Sums up one sitting with one book, and carries what is known from earlier ones. Numbers only.
import { HEAD_AWAY_MS } from '../../shared/attention.ts'
import type { Baseline, NudgeKind, NudgeResponse, ParagraphRead } from '../../shared/types.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { fetchBaseline, sendNudge, sendSession, sendSweeps } from './historyApi.ts'

const SEND_EVERY_MS = 60_000
const MAX_STEP_MS = 4_000 // a longer gap between snapshots was not reading
const SWEEPS_EVERY_MS = 10_000 // the window sweeps are counted over

const unknown: Baseline = { recording: false, msPerWord: 0, ignored: { still: false, help: false } }

function createSitting(docId: string) {
  const id = crypto.randomUUID()
  const paragraphs = new Map<string, ParagraphRead>()
  const totals = { activeMs: 0, yawns: 0, eyesClosed: 0, lookedAway: 0 }
  let known = unknown
  let source: 'gaze' | 'scroll' = 'scroll'
  let shut = false
  let away = false
  let seenAt = 0
  let sentAt = performance.now()
  let sweptAt = sentAt
  void fetchBaseline(docId).then((b) => (known = b), () => {})

  function send() {
    sentAt = performance.now()
    if (!known.recording || !paragraphs.size) return
    const activeMs = Math.round(totals.activeMs)
    void sendSession(id, { docId, source, ...totals, activeMs, paragraphs: [...paragraphs.values()] })
      .catch(() => {}) // the next send carries the same totals again
  }

  return {
    docId,
    get baseline() {
      return known
    },
    note({ page, block, activeBlock, signals, sweeps, screenWords }: ReaderSnapshot) {
      const now = performance.now()
      if (seenAt) totals.activeMs += Math.min(now - seenAt, MAX_STEP_MS)
      seenAt = now
      source = signals.source
      paragraphs.set(`${page}:${block}`, {
        page,
        block,
        words: activeBlock.trim().split(/\s+/).length,
        ms: Math.round(signals.dwellMs),
        rereads: signals.regressions,
      })
      // Count each episode once, when it starts.
      const nowShut = signals.eyesClosedMs >= 4_000
      const nowAway = signals.headAwayMs >= HEAD_AWAY_MS
      if (nowShut && !shut) totals.eyesClosed += 1
      if (nowAway && !away) totals.lookedAway += 1
      ;[shut, away] = [nowShut, nowAway]
      totals.yawns = Math.max(totals.yawns, signals.yawns)
      if (now - sentAt >= SEND_EVERY_MS) send()
      if (signals.source === 'gaze' && now - sweptAt >= SWEEPS_EVERY_MS) {
        sweptAt = now
        const sample = { sweeps, screenWords, dwellMs: Math.round(signals.dwellMs) }
        console.info('[sweep]', sample)
        if (known.recording) void sendSweeps(sample).catch(() => {})
      }
    },
    respond(kind: NudgeKind, response: NudgeResponse) {
      if (!known.recording) return
      void sendNudge({ sessionId: id, docId, kind, response }).catch(() => {})
    },
    send,
  }
}

export function createHistory() {
  let sitting: ReturnType<typeof createSitting> | null = null
  return {
    note(snapshot: ReaderSnapshot) {
      if (sitting?.docId !== snapshot.docId) {
        sitting?.send()
        sitting = createSitting(snapshot.docId)
      }
      sitting.note(snapshot)
    },
    baseline: () => sitting?.baseline ?? unknown,
    respond: (kind: NudgeKind, response: NudgeResponse) => sitting?.respond(kind, response),
    send: () => sitting?.send(),
  }
}

export type History = ReturnType<typeof createHistory>
