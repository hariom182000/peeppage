import { record } from '../record.ts'
import { call, UpstreamError } from './client.ts'

const PIECE = 200 // speech time grows with length; short pieces are made side by side
const MOST = 2_500

/** Sentences gathered into pieces of about PIECE characters. */
export function pieces(text: string): string[] {
  const out: string[] = []
  for (const sentence of text.slice(0, MOST).split(/(?<=[.!?।॥])\s+/)) {
    const last = out.at(-1)
    if (last && last.length + sentence.length < PIECE) out[out.length - 1] = `${last} ${sentence}`
    else out.push(sentence)
  }
  return out
}

async function speakPiece(key: string, text: string, languageCode: string): Promise<string> {
  const body = {
    text,
    language_code: languageCode,
    model: 'bulbul:v4-flash',
    speaker: 'aparna_en_companion',
    output_audio_codec: 'mp3',
  }
  const { audios } = record(await call('/text-to-speech', key, body, 30_000))
  const audio = Array.isArray(audios) ? audios[0] : null
  if (typeof audio !== 'string' || !audio) throw new UpstreamError(200)
  return audio
}

/** MP3 frames stand on their own, so the pieces join end to end. */
export async function speak(key: string, text: string, languageCode: string): Promise<string> {
  const clips = await Promise.all(pieces(text).map((piece) => speakPiece(key, piece, languageCode)))
  if (clips.length === 1) return clips[0]!
  const joined = clips.map((clip) => atob(clip)).join('')
  return btoa(joined)
}

export async function transcribe(key: string, audio: Blob, filename: string): Promise<string> {
  const form = new FormData()
  form.set('file', audio, filename)
  form.set('model', 'saaras:v4')
  form.set('mode', 'transcribe')
  form.set('language_code', 'unknown')
  const { transcript } = record(await call('/speech-to-text', key, form, 30_000))
  if (typeof transcript !== 'string') throw new UpstreamError(200)
  return transcript.trim()
}
