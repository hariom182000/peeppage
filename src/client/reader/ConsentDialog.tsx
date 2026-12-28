import { useState } from 'react'
import { Mark } from '../ui/Brand.tsx'

/** Asked once, before the camera is ever touched. History is on unless unticked. */
export function ConsentDialog({ onChoose }: { onChoose: (camera: boolean, history: boolean) => void }) {
  const [history, setHistory] = useState(true)
  return (
    <div className="eye-veil">
      <div className="eye-card" role="dialog" aria-modal="true" aria-labelledby="consent-title">
        <span className="eye-pulse"><Mark size={72} /></span>
        <h2 id="consent-title">May we use your <em>camera?</em></h2>
        <p>
          It shows PeepPage where you are reading and when you drift. Video stays on this device, and your browser
          decides there when to help.
        </p>
        <label className="consent-check">
          <input type="checkbox" checked={history} onChange={(e) => setHistory(e.target.checked)} />
          Keep my reading history, so help fits how I read
        </label>
        <button className="btn btn-primary btn-large" onClick={() => onChoose(true, history)} autoFocus>
          Allow camera
        </button>
        <button className="btn btn-quiet" onClick={() => onChoose(false, history)}>
          Read without eye tracking
        </button>
        <p className="eye-fine">
          You can change this in Profile. <a href="/privacy" target="_blank">Privacy policy</a>
        </p>
      </div>
    </div>
  )
}
