// What the reader has already told us in this sign-in. Held in memory only, so a reload starts fresh.
import { clearCalibration } from './webgazer.ts'

let declined = false
let calibrated = false

export const hasDeclined = () => declined
export const isCalibrated = () => calibrated

export function setDeclined(value: boolean) {
  declined = value
}

export function setCalibrated(value: boolean) {
  calibrated = value
}

/** On sign-out: the next reader in this tab must not inherit the last one's choices or face. */
export function forgetEyeSession() {
  declined = false
  calibrated = false
  clearCalibration()
}
