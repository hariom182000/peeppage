/** Two soft notes. Silently does nothing if the browser won't allow sound yet. */
export function chime() {
  try {
    const audio = new AudioContext()
    const volume = audio.createGain()
    volume.connect(audio.destination)
    volume.gain.setValueAtTime(0.08, audio.currentTime)
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.6)
    for (const [pitch, at] of [[660, 0], [880, 0.15]] as const) {
      const note = audio.createOscillator()
      note.frequency.value = pitch
      note.connect(volume)
      note.start(audio.currentTime + at)
      note.stop(audio.currentTime + 0.6)
    }
    setTimeout(() => void audio.close(), 1000)
  } catch {
    // No audio available: the card on screen is enough.
  }
}
