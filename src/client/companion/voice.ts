// The one voice of the app. Starting anything stops whatever was playing, so prompts never overlap.
const REPEAT_MS = 10 * 60_000
const lastSpoken = new Map<string, number>()
let stop = () => {}

export function silence() {
  stop()
  stop = () => {}
}

/** May this prompt be spoken unasked? Each prompt at most once in ten minutes; others are unaffected. */
export function takeVoiceTurn(prompt: string) {
  if (performance.now() - (lastSpoken.get(prompt) ?? -REPEAT_MS) < REPEAT_MS) return false
  lastSpoken.set(prompt, performance.now())
  return true
}

export function speak(text: string) {
  silence()
  speechSynthesis.speak(new SpeechSynthesisUtterance(text))
  stop = () => speechSynthesis.cancel()
}

/** Something to say aloud. `play` rejects when the browser won't start it unasked. */
export type Clip = { play: (onEnd?: () => void) => Promise<void> }

/** Speech made by the server. */
export function audioClip(base64: string, mime = 'audio/mpeg'): Clip {
  const audio = new Audio(`data:${mime};base64,${base64}`)
  return {
    play(onEnd) {
      silence()
      stop = () => audio.pause()
      audio.currentTime = 0
      audio.onended = onEnd ?? null
      return audio.play()
    },
  }
}

// A voice installed on the device for the language: free, and the words go nowhere. Network voices are left out,
// and so are the many novelty voices some systems list first.
const deviceVoice = (language = 'en') => {
  const local = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.startsWith(language))
  if (language !== 'en') return local[0]
  return local.find((v) => v.default) ?? local.find((v) => /^(Rishi|Samantha|Daniel|Karen|Microsoft)/.test(v.name))
}
speechSynthesis.getVoices() // the list loads lazily; ask for it early

export const hasDeviceVoice = () => Boolean(deviceVoice())

/** The same, spoken by the device. Null when it has no suitable voice. */
export function deviceClip(text: string, language?: string): Clip | null {
  const voice = deviceVoice(language?.slice(0, 2))
  if (!voice) return null
  return {
    play(onEnd) {
      silence()
      const line = new SpeechSynthesisUtterance(text)
      line.voice = voice
      line.onend = () => onEnd?.()
      stop = () => {
        line.onend = null
        speechSynthesis.cancel()
      }
      speechSynthesis.speak(line)
      return Promise.resolve()
    },
  }
}
