import type { Camera } from './useCamera.ts'
import type { GazeHealth } from './useGazeHealth.ts'

/** A slim bar for the two things worth saying: tracking has drifted, or it couldn't start. */
export function EyeNotice({ camera, health }: { camera: Camera; health: GazeHealth }) {
  if (health.drifted) {
    return (
      <div className="eye-notice" role="status">
        <span>Eye tracking looks off. A quick recalibration will fix it.</span>
        <button className="btn btn-quiet" onClick={camera.recalibrate}>Recalibrate</button>
        <button className="text-btn" onClick={health.dismiss}>Not now</button>
      </div>
    )
  }
  if (camera.status !== 'off' || !camera.message) return null
  return (
    <div className="eye-notice" role="alert">
      <span>{camera.message}</span>
      <button className="btn btn-quiet" onClick={() => void camera.turnOn()}>Try camera again</button>
    </div>
  )
}
