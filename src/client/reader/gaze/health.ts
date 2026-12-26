// Pure checks for a calibration that has stopped matching the reader.
import type { GazePoint } from './reading.ts'

export const GLANCES = 10
export const CLICKS = 5

/** Distance from gaze to click, as a share of the screen diagonal. People look where they click. */
export const clickError = (gaze: GazePoint, x: number, y: number) =>
  Math.hypot(gaze.x - x, gaze.y - y) / Math.hypot(innerWidth, innerHeight)

export const isOffscreen = ({ x, y }: GazePoint) =>
  x < -100 || y < -100 || x > innerWidth + 100 || y > innerHeight + 100

/** Only "very bad" counts: the typical click is far from the gaze. */
export const clicksMiss = (errors: number[]) =>
  errors.length >= 3 && [...errors].sort((a, b) => a - b)[Math.floor(errors.length / 2)]! > 0.3

export const mostlyOffscreen = (glances: boolean[]) =>
  glances.length >= GLANCES && glances.filter(Boolean).length > glances.length * 0.6
