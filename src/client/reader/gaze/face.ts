// What one camera frame says about the reader, from the face points WebGazer finds. Stays in this tab.
type Point = number[]

export type FaceMeasures = {
  eyes: number // lid gap / eye width: about 0.25 open, 0.2 lowered to read
  mouth: number // lip gap / mouth width: about 0 closed, 0.3 talking, over 0.5 yawning
  yaw: number // where the nose sits between the cheeks: 0.5 facing the camera
  pitch: number // where the nose sits between forehead and chin
}

// MediaPipe FaceMesh point numbers.
const EYES = [[159, 145, 33, 133], [386, 374, 362, 263]] // upper lid, lower lid, corners
const MOUTH = [13, 14, 78, 308]
const NOSE = 1, FOREHEAD = 10, CHIN = 152, CHEEKS = [234, 454]

export function measureFace(face: Point[]): FaceMeasures {
  const at = (i: number) => face[i]!
  const distance = (a: number, b: number) => Math.hypot(at(a)[0]! - at(b)[0]!, at(a)[1]! - at(b)[1]!)
  const gap = ([top, bottom, left, right]: number[]) => distance(top!, bottom!) / distance(left!, right!)
  const along = (from: number, to: number, axis: 0 | 1) =>
    (at(NOSE)[axis]! - at(from)[axis]!) / (at(to)[axis]! - at(from)[axis]!)
  return {
    eyes: (gap(EYES[0]!) + gap(EYES[1]!)) / 2,
    mouth: gap(MOUTH),
    yaw: along(CHEEKS[0]!, CHEEKS[1]!, 0),
    pitch: along(FOREHEAD, CHIN, 1),
  }
}

const STALE_MS = 1000

/** `read` returns the newest face points; an unchanged array means no face has been seen since. */
export function createFaceWatch(read: () => Point[] | null | undefined) {
  let face: Point[] | null | undefined
  let seenAt = 0
  /** null: no face right now. undefined: none found yet, so nothing can be said. */
  return function measure(): FaceMeasures | null | undefined {
    const next = read()
    const now = performance.now()
    if (next !== face) [face, seenAt] = [next, now]
    if (!face) return undefined
    return now - seenAt < STALE_MS ? measureFace(face) : null
  }
}
