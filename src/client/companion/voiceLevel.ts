/** Publishes how loud the microphone is, 0 to 1, as --voice on the page, until the returned stop. */
export function watchLevel(stream: MediaStream) {
  const root = document.documentElement.style
  let frame = 0
  let context: AudioContext | undefined
  try {
    context = new AudioContext()
    const analyser = context.createAnalyser()
    analyser.fftSize = 256
    context.createMediaStreamSource(stream).connect(analyser)
    const samples = new Uint8Array(analyser.fftSize)
    const read = () => {
      analyser.getByteTimeDomainData(samples)
      const loudness = Math.sqrt(samples.reduce((sum, s) => sum + (s - 128) ** 2, 0) / samples.length) / 40
      root.setProperty('--voice', String(Math.min(1, loudness).toFixed(2)))
      frame = requestAnimationFrame(read)
    }
    read()
  } catch {
    // no audio graph: the rings still move, just not with the voice
  }
  return () => {
    cancelAnimationFrame(frame)
    root.removeProperty('--voice')
    void context?.close()
  }
}
