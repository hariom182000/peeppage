import type { Camera } from './useCamera.ts'

/** A slim bar for when the camera couldn't start. */
export function EyeNotice({ camera }: { camera: Camera }) {
  if (camera.status !== 'off' || !camera.message) return null
  return (
    <div className="eye-notice" role="alert">
      <span>{camera.message}</span>
      <button className="btn btn-quiet" onClick={() => void camera.turnOn()}>Try camera again</button>
    </div>
  )
}
