// Pure interpretation of raw gaze predictions.

export type GazePoint = { x: number; y: number; t: number }

export type GazeReading =
  | { kind: 'unavailable' } // not calibrated or unreliable: use the scroll fallback
  | { kind: 'away' } // off the reading area, or no face
  | { kind: 'on'; x: number; y: number }

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]!

/** Median of recent gaze points, or null when they are too scattered to trust. */
function steadyPoint(points: GazePoint[], viewportHeight: number) {
  if (points.length < 3) return null
  const x = median(points.map((p) => p.x))
  const y = median(points.map((p) => p.y))
  const spread = median(points.map((p) => Math.abs(p.y - y)))
  return spread > viewportHeight * 0.2 ? null : { x, y }
}

export function readGaze(points: GazePoint[], lastFace: number, area: DOMRect): GazeReading {
  const now = performance.now()
  // No prediction for a long time means a dead tracker or an absent reader; stop trusting it.
  if (now - lastFace > 30_000) return { kind: 'unavailable' }
  if (now - lastFace > 1500) return { kind: 'away' }
  const point = steadyPoint(points.filter((p) => now - p.t < 1000), area.height)
  if (!point) return { kind: 'unavailable' }
  const margin = 100 // webcam gaze is coarse
  const inside =
    point.x > area.left - margin && point.x < area.right + margin &&
    point.y > area.top - margin && point.y < area.bottom + margin
  return inside ? { kind: 'on', ...point } : { kind: 'away' }
}
