// Turns frame-by-frame face measures into signs of fading attention. Pure apart from console notes.
import { HEAD_AWAY_MS } from '../../../shared/attention.ts'
import type { FaceMeasures } from '../gaze/face.ts'

const CLOSED_BELOW = 0.14 // shut for anyone
const CLOSED_SHARE = 0.65 // or this far below the reader's own open eyes (glasses, narrow eyes)
const FLICKER_MS = 1_500 // a shorter gap does not end a stretch: detection wobbles on shut eyes
const LEVEL_MS = 10_000
const YAWN_ABOVE = 0.5
const YAWN_MS = 2_000 // talking opens the mouth only briefly
const TURNED_YAW = 0.18
const TURNED_PITCH = 0.14
const UNMISTAKABLE = 1.5 // a turn this many times the threshold, or no face at all, counts double
const BASELINE_FRAMES = 20 // the reader's own straight-ahead pose, learnt at the start
const HOLD_MS = 10_000 // report a stretch this long after it ends, so no consumer misses it
const SHARE_MS = 60_000
const YAWN_MEMORY_MS = 300_000

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!

/** How long something has been going on, remembered briefly after it stops. */
function stretch(name: string) {
  let ms = 0
  let gap = 0
  let held = 0
  let heldFor = 0
  return {
    /** `weight` hurries a clear sign to where it is acted on; after that it counts real time. */
    update(on: boolean, dt: number, weight = 1) {
      heldFor -= dt
      if (on) {
        ms += ms < HEAD_AWAY_MS ? dt * weight : dt
        gap = 0
        return
      }
      gap += dt
      if (!ms || gap <= FLICKER_MS) return
      if (ms >= 2000) console.info(`[attention] ${name} for ${(ms / 1000).toFixed(1)}s`)
      ;[held, heldFor, ms] = [ms, HOLD_MS, 0]
    },
    get ms() {
      return Math.round(Math.max(ms, heldFor > 0 ? held : 0))
    },
  }
}

export function createVitals() {
  const poses: FaceMeasures[] = []
  let straight: { yaw: number; pitch: number; eyes: number } | null = null
  let levels: { at: number; level: number }[] = []
  const closed = stretch('eyes closed')
  const away = stretch('head turned away')
  const unseen = stretch('out of view')
  let frames: { at: number; dt: number; shut: boolean }[] = []
  let yawnMs = 0
  let yawnTimes: number[] = []
  let clock = 0

  function turned(face: FaceMeasures) {
    if (!straight) {
      poses.push(face)
      if (poses.length < BASELINE_FRAMES) return false
      straight = {
        yaw: median(poses.map((p) => p.yaw)),
        pitch: median(poses.map((p) => p.pitch)),
        eyes: median(poses.map((p) => p.eyes)),
      }
    }
    return Math.abs(face.yaw - straight.yaw) > TURNED_YAW || Math.abs(face.pitch - straight.pitch) > TURNED_PITCH
  }

  const turnedFar = (face: FaceMeasures) =>
    Boolean(straight) &&
    (Math.abs(face.yaw - straight!.yaw) > TURNED_YAW * UNMISTAKABLE ||
      Math.abs(face.pitch - straight!.pitch) > TURNED_PITCH * UNMISTAKABLE)

  return {
    /** `face` is null when nobody is in view, undefined when the camera can't say. */
    update(face: FaceMeasures | null | undefined, dt: number) {
      clock += dt
      const headAway = face === null || (face ? turned(face) : false)
      // A nodding head still counts: only turning sideways hides the eyes.
      const sideways = Boolean(face && straight && Math.abs(face.yaw - straight.yaw) > TURNED_YAW)
      const limit = Math.max(CLOSED_BELOW, (straight?.eyes ?? 0) * CLOSED_SHARE)
      const shut = Boolean(face && !sideways && face.eyes < limit)
      if (face && straight) levels.push({ at: clock, level: face.eyes / straight.eyes })
      levels = levels.filter((l) => clock - l.at < LEVEL_MS)
      closed.update(shut, dt)
      const weight = face === null || (face && turnedFar(face)) ? 2 : 1
      away.update(headAway, dt, weight)
      unseen.update(face === null, dt, 2)
      if (face && !headAway) frames.push({ at: clock, dt, shut })
      frames = frames.filter((f) => clock - f.at < SHARE_MS)

      const before = yawnMs
      yawnMs = face && face.mouth > YAWN_ABOVE ? yawnMs + dt : 0
      if (before < YAWN_MS && yawnMs >= YAWN_MS) {
        yawnTimes.push(clock)
        console.info('[attention] yawn')
      }
      yawnTimes = yawnTimes.filter((t) => clock - t < YAWN_MEMORY_MS)
      return { headAway, shut }
    },
    sample() {
      const seen = frames.reduce((total, f) => total + f.dt, 0)
      const shutFor = frames.reduce((total, f) => total + (f.shut ? f.dt : 0), 0)
      return {
        eyesClosedMs: closed.ms,
        headAwayMs: away.ms,
        outOfViewMs: unseen.ms,
        yawns: yawnTimes.length,
        // For the logs: the lowest the eyes got lately, as a share of this reader's open eyes.
        eyeOpenness: levels.length ? Math.round(Math.min(...levels.map((l) => l.level)) * 100) / 100 : 0,
        // Too little to judge until half a minute has been seen.
        eyesClosedShare: seen >= SHARE_MS / 2 ? Math.round((shutFor / seen) * 100) / 100 : 0,
      }
    },
  }
}

export type Vitals = ReturnType<typeof createVitals>
