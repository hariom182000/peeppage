import type { ReactNode } from 'react'
import { Icon } from '../../ui/icons.tsx'
import type { Camera } from '../gaze/useCamera.ts'

type Props = { open: boolean; companion: ReactNode; camera: Camera; onClose: () => void }

/** The margin. Stays mounted when hidden, because the companion lives in it. */
export function SidePanel({ open, companion, camera, onClose }: Props) {
  return (
    <aside className={open ? 'room-side room-side-open' : 'room-side'}>
      <div className="room-side-head">
        <button className="icon-btn" onClick={onClose} aria-label="Hide margin" title="Hide margin">
          <Icon name="right" size={16} />
        </button>
        <h2>In the margin</h2>
      </div>
      <div className="room-side-body">
        {companion}
        {camera.status === 'on' && (
          <button className="btn btn-quiet room-recalibrate" onClick={camera.recalibrate}>Recalibrate eye tracking</button>
        )}
      </div>
    </aside>
  )
}
