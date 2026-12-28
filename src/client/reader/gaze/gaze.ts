// Webcam gaze: starts the tracker and keeps the last second of predictions.
import { createFaceWatch, type FaceMeasures } from './face.ts'
import { isCalibrated, setCalibrated } from './memory.ts'
import { readGaze, type GazePoint, type GazeReading } from './reading.ts'
import { countSweeps } from './sweep.ts'
import { clearCalibration, configure, loadWebGazer, release, showPreview, type WebGazer } from './webgazer.ts'

export type Gaze = {
  read(area: DOMRect): GazeReading
  /** The newest prediction, or null when no face has been seen just now. */
  latest(): GazePoint | null
  face(): FaceMeasures | null | undefined
  /** Line-like sweeps across text of this width in the last 10 seconds. */
  sweeps(width: number): number
  /** Shows the camera preview and gaze dot while calibrating. */
  setCalibrating(on: boolean): void
  stop(): void
}

/** begin() can hang if the model fails to load, so race it against a timeout and the abort. */
async function begin(wg: WebGazer, signal: AbortSignal) {
  const started = wg.begin()
  let timer = 0
  try {
    await Promise.race([
      started,
      new Promise((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('The eye tracker did not start')), 45_000)
        signal.addEventListener('abort', () => reject(signal.reason), { once: true })
      }),
    ])
    signal.throwIfAborted()
  } catch (error) {
    release(wg)
    started.then(() => release(wg), () => {}) // if it starts late, shut it down again
    throw error
  } finally {
    clearTimeout(timer)
  }
}

export async function startGaze(signal: AbortSignal): Promise<Gaze> {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('The camera needs HTTPS or localhost')
  }
  const wg = await loadWebGazer()
  signal.throwIfAborted()

  let calibrating = !isCalibrated()
  let lastFace = 0
  let points: GazePoint[] = []
  const trail: GazePoint[] = [] // ten seconds, for sweeps

  configure(wg, calibrating)
  wg.setGazeListener((data) => {
    if (!data || !Number.isFinite(data.x) || !Number.isFinite(data.y)) return
    const t = performance.now()
    lastFace = t
    const point = { x: data.x, y: data.y, t }
    points = [...points.filter((p) => t - p.t < 1000), point]
    trail.push(point)
    while (t - trail[0]!.t > 10_000) trail.shift()
  })
  await begin(wg, signal)
  const measure = createFaceWatch(() => wg.getTracker().getPositions())

  return {
    read(area) {
      if (calibrating) return { kind: 'unavailable' }
      return readGaze(points, lastFace, area)
    },
    latest() {
      const point = points.at(-1)
      return point && performance.now() - point.t < 1500 ? point : null
    },
    face() {
      const face = calibrating ? undefined : measure()
      // For tuning: localStorage.setItem('peeppage-debug', '1') prints every measurement.
      if (localStorage.getItem('peeppage-debug')) console.info('[face]', face)
      return face
    },
    sweeps: (width) => (calibrating ? 0 : countSweeps(trail.filter((p) => performance.now() - p.t < 10_000), width)),
    setCalibrating(on) {
      calibrating = on
      // Recalibrating starts clean rather than averaging in the data that drifted.
      if (on) clearCalibration()
      setCalibrated(!on)
      showPreview(wg, on)
    },
    stop: () => release(wg),
  }
}
