import { record } from '../record.ts'
import { call, UpstreamError } from './client.ts'

export async function speak(key: string, text: string, languageCode: string): Promise<string> {
  const body = {
    text: text.slice(0, 2500),
    language_code: languageCode,
    model: 'bulbul:v4-flash',
    speaker: 'aparna_en_companion',
    output_audio_codec: 'mp3',
  }
  const { audios } = record(await call('/text-to-speech', key, body, 15_000))
  const audio = Array.isArray(audios) ? audios[0] : null
  if (typeof audio !== 'string' || !audio) throw new UpstreamError(200)
  return audio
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
