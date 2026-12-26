// The multipart body of /checkin/answer: an `audio` file and a JSON `context` field.
import type { CheckinAnswerMeta } from '../../../shared/types.ts'
import { parseContext } from '../context.ts'
import { record } from '../record.ts'

export const MAX_AUDIO_BYTES = 5 * 1024 * 1024 // a 30 s clip is far below this, except uncompressed stereo
const MAX_QUESTION = 500

// Container types Saaras accepts that browsers record, mapped to a file extension.
export const AUDIO_TYPES: Record<string, string> = {
  'audio/webm': 'webm', // Chrome, Firefox (opus)
  'video/webm': 'webm',
  'audio/mp4': 'mp4', // Safari
  'audio/x-m4a': 'm4a',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/mpeg': 'mp3',
}

function parseJson(value: unknown): unknown {
  try {
    return typeof value === 'string' ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export function parseAnswer(form: Record<string, unknown>) {
  const { audio } = form
  const body = parseJson(form.context)
  const context = parseContext(body)
  const { question } = record(body)
  if (!(audio instanceof File) || !audio.size || !context) return null
  if (typeof question !== 'string' || !question.trim()) return null
  const meta: CheckinAnswerMeta = { ...context, question: question.slice(0, MAX_QUESTION) }
  return { audio, meta }
}
