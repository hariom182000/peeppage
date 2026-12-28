// Reading moves the eyes across a line and snaps them back; staring does not. Experimental and coarse:
// it may only ever delay a nudge, never cause one.
import type { GazePoint } from './reading.ts'

const BUCKET_MS = 250 // the middle of each quarter second, to ride out jitter
const SWING = 0.35 // of the text's width
const RISE_MS = 1000 // a line takes at least this long to read
const RETURN_MS = 750 // and the eyes come back quickly

function path(points: GazePoint[]) {
  const buckets = new Map<number, number[]>()
  for (const { x, t } of points) {
    const key = Math.floor(t / BUCKET_MS)
    const bucket = buckets.get(key)
    if (bucket) bucket.push(x)
    else buckets.set(key, [x])
  }
  return [...buckets].map(([key, xs]) => ({ t: key * BUCKET_MS, x: xs.sort((a, b) => a - b)[xs.length >> 1]! }))
}

/** How many times the gaze crossed the text left to right and came back. */
export function countSweeps(points: GazePoint[], width: number): number {
  const trail = path(points)
  const swing = width * SWING
  if (!trail.length || swing <= 0) return 0
  let low = trail[0]!
  let high = low
  let count = 0
  for (const point of trail) {
    if (point.x > high.x) high = point
    const rose = high.x - low.x >= swing
    if (rose && high.x - point.x >= swing) {
      if (high.t - low.t >= RISE_MS && point.t - high.t <= RETURN_MS) count += 1
      low = high = point
    } else if (!rose && point.x < low.x) {
      low = high = point
    }
  }
  return count
}
