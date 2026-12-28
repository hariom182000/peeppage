import type { NudgeReport, ParagraphRead, SessionReport } from '../../shared/types.ts'
import { record } from '../ai/record.ts'
import { isDocId } from '../books/input.ts'

const MAX_PARAGRAPHS = 2_000

const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0
export const isSessionId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v)

function paragraph(value: unknown): ParagraphRead | null {
  const { page, block, words, ms, rereads } = record(value)
  const clean = { page, block, words, ms, rereads }
  return Object.values(clean).every(isCount) ? (clean as ParagraphRead) : null
}

export function parseSession(body: unknown): SessionReport | null {
  const { docId, source, activeMs, yawns, eyesClosed, lookedAway, paragraphs } = record(body)
  if (typeof docId !== 'string' || !isDocId(docId) || (source !== 'gaze' && source !== 'scroll')) return null
  if (![activeMs, yawns, eyesClosed, lookedAway].every(isCount)) return null
  if (!Array.isArray(paragraphs) || paragraphs.length > MAX_PARAGRAPHS) return null
  const clean = paragraphs.map(paragraph)
  if (clean.includes(null)) return null
  return { docId, source, activeMs, yawns, eyesClosed, lookedAway, paragraphs: clean } as SessionReport
}

export function parseNudge(body: unknown): NudgeReport | null {
  const { sessionId, docId, kind, response } = record(body)
  if (!isSessionId(sessionId) || typeof docId !== 'string' || !isDocId(docId)) return null
  if (!['still', 'help', 'away', 'question'].includes(kind as string)) return null
  if (response !== 'helpful' && response !== 'dismissed') return null
  return { sessionId, docId, kind, response } as NudgeReport
}
