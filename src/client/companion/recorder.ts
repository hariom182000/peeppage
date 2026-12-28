// One short microphone recording. The mic is opened by start and released on every exit path.
import { watchLevel } from './voiceLevel.ts'

// Sarvam's synchronous speech-to-text accepts at most 30 s of audio.
const MAX_RECORDING_MS = 28_000

const PREFERRED_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

type Options = {
  onDone: (audio: Blob) => void
  onError: () => void
  signal: AbortSignal // aborting discards the audio, even while the permission prompt is open
}

// Returns a function that finishes the recording and delivers the audio.
export async function startRecording({ onDone, onError, signal }: Options) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  let unwatch = () => {}
  const release = () => {
    unwatch()
    unwatch = () => {}
    stream.getTracks().forEach((track) => track.stop())
  }
  if (signal.aborted) {
    release()
    throw new DOMException('Recording cancelled', 'AbortError')
  }
  try {
    const mimeType = PREFERRED_TYPES.find((type) => MediaRecorder.isTypeSupported(type))
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    const chunks: Blob[] = []
    let discarded = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const finish = () => {
      clearTimeout(timer)
      if (recorder.state !== 'inactive') recorder.stop()
      release()
    }
    const discard = () => {
      discarded = true
      finish()
    }
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data)
    }
    recorder.onstop = () => {
      clearTimeout(timer)
      release()
      // Drop the codecs parameter: some speech APIs only accept the bare media type.
      const type = (recorder.mimeType || mimeType || 'audio/webm').split(';')[0]
      if (!discarded) onDone(new Blob(chunks, { type }))
    }
    recorder.onerror = () => {
      discard()
      onError()
    }
    signal.addEventListener('abort', discard, { once: true })
    recorder.start()
    unwatch = watchLevel(stream)
    timer = setTimeout(finish, MAX_RECORDING_MS)
    return finish
  } catch (error) {
    release()
    throw error
  }
}
