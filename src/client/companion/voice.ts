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

export function playClip(clip: HTMLAudioElement) {
  silence()
  stop = () => clip.pause()
  clip.currentTime = 0
  return clip.play()
}
