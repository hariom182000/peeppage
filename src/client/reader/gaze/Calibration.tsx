import { useState } from 'react'

const SPOTS = [10, 50, 90].flatMap((y) => [8, 50, 92].map((x) => ({ x, y })))
const CLICKS = 3

/** WebGazer learns from clicks: the user looks at each dot while clicking it. */
export function Calibration({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [clicks, setClicks] = useState(0)
  const done = Math.floor(clicks / CLICKS)
  const spot = SPOTS[done]
  return (
    <div className="calibration" role="dialog" aria-label="Eye tracking calibration">
      <div className="calibration-help">
        <p className="eyebrow">Calibration · dot {Math.min(done + 1, SPOTS.length)} of {SPOTS.length}</p>
        <h2>Look at the dot, then click it.</h2>
        <p>Three clicks each. Keep your face in the camera box until it turns green.</p>
        <p className="eye-fine">Your video stays on this device.</p>
        <button className="btn btn-quiet" onClick={onCancel}>Read without eye tracking</button>
      </div>
      {spot && (
        <button
          className="calibration-dot"
          aria-label={`Calibration dot ${done + 1}, ${CLICKS - (clicks % CLICKS)} clicks left`}
          style={{ left: `${spot.x}%`, top: `${spot.y}%`, scale: String(1 - 0.2 * (clicks % CLICKS)) }}
          onClick={() => {
            if (clicks + 1 === SPOTS.length * CLICKS) onDone()
            setClicks(clicks + 1)
          }}
        />
      )}
    </div>
  )
}
