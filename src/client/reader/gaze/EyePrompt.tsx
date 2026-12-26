import { Mark } from '../../ui/Brand.tsx'

/** Shown while the browser asks for the camera and the tracker loads. */
export function EyePrompt({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="eye-veil">
      <div className="eye-card" role="dialog" aria-modal="true" aria-labelledby="eye-title">
        <span className="eye-pulse"><Mark size={72} /></span>
        <h2 id="eye-title">Let your page <em>see you.</em></h2>
        <p>
          Choose <strong>Allow</strong> when your browser asks for the camera. PeepPage follows your eyes to
          notice when a line stops you.
        </p>
        <p className="eye-fine">Video is processed on this device and never uploaded or saved.</p>
        <p className="eye-wait" role="status">Waiting for your camera…</p>
        <button className="btn btn-quiet" onClick={onSkip} autoFocus>Read without eye tracking</button>
      </div>
    </div>
  )
}
