import { Icon } from '../../ui/icons.tsx'
import type { Camera } from './useCamera.ts'

const STATE_LABEL = {
  off: 'Off',
  starting: 'Starting',
  resuming: 'Resuming',
  calibrating: 'Calibrating',
  on: 'Watching',
}
const TOGGLE_LABEL = {
  off: 'Turn on camera',
  starting: 'Cancel',
  resuming: 'Turn off camera',
  calibrating: 'Turn off camera',
  on: 'Turn off camera',
}

export function FocusCard({ camera, seen }: { camera: Camera; seen: boolean }) {
  const { status, turnOn, turnOff, recalibrate } = camera
  return (
    <section className={`focus-card focus-${status}`}>
      <div className="focus-head">
        <Icon name="eye" size={18} />
        <strong>Eye tracking</strong>
        <span className="focus-state">{status === 'on' && !seen ? "Can't see you" : STATE_LABEL[status]}</span>
      </div>
      <p>
        Your PDF and camera video stay on this device. Text from pages you've read, and any voice reply, are
        sent for AI help.
      </p>
      <div className="focus-actions">
        <button className="btn btn-quiet" onClick={status === 'off' ? () => void turnOn() : turnOff}>
          {TOGGLE_LABEL[status]}
        </button>
        {status === 'on' && <button className="btn btn-quiet" onClick={recalibrate}>Recalibrate</button>}
      </div>
    </section>
  )
}
