import { Calibration } from './Calibration.tsx'
import { EyePrompt } from './EyePrompt.tsx'
import type { Camera } from './useCamera.ts'

/** The full-screen steps between asking for the camera and reading with it. */
export function EyeSetup({ camera }: { camera: Camera }) {
  if (camera.status === 'starting') return <EyePrompt onSkip={camera.turnOff} />
  if (camera.status !== 'calibrating') return null
  return <Calibration onDone={camera.finishCalibration} onCancel={camera.turnOff} />
}
