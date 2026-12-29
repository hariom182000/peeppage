import { Icon } from '../../ui/icons.tsx'
import type { Camera } from './useCamera.ts'
import type { GazeHealth } from './useGazeHealth.ts'

const STATE = { off: 'off', starting: 'starting', resuming: 'resuming', calibrating: 'calibrating', on: 'on' }

/** Eye tracking at a glance, one click to change it. Red once calibration stops matching, with the fix. */
export function EyeToggle({ camera, health }: { camera: Camera; health: GazeHealth }) {
  const off = camera.status === 'off'
  const drifted = camera.status === 'on' && health.drifted
  const state = drifted ? 'needs recalibrating'
    : camera.status === 'on' && !health.seen ? "on, but can't see you" : STATE[camera.status]
  const press = drifted ? health.toggle : off ? () => void camera.turnOn() : camera.turnOff

  return (
    <>
      <button
        className={`icon-btn eye-dot${off ? '' : ' eye-dot-on'}${drifted ? ' eye-dot-drift' : ''}`}
        onClick={press}
        aria-label={drifted ? 'Eye tracking needs recalibrating' : off ? 'Turn on eye tracking' : 'Turn off eye tracking'}
        aria-expanded={drifted ? health.asking : undefined}
        title={`Eye tracking ${state}`}
      >
        <Icon name="eye" size={18} />
      </button>
      {drifted && health.asking && (
        <div className="eye-fix" role="status">
          <strong>Eye tracking has drifted</strong>
          <p>A few dots will line it up again.</p>
          <div>
            <button className="btn btn-primary" onClick={camera.recalibrate}>Recalibrate</button>
            <button className="btn btn-quiet" onClick={health.toggle}>Not now</button>
          </div>
          <button className="text-btn" onClick={camera.turnOff}>Turn the camera off</button>
        </div>
      )}
    </>
  )
}
