import type { ReactNode } from 'react'
import { FocusCard } from '../gaze/FocusCard.tsx'
import type { Camera } from '../gaze/useCamera.ts'

type Props = { open: boolean; companion: ReactNode; camera: Camera; seen: boolean }

export function SidePanel({ open, companion, camera, seen }: Props) {
  return (
    <aside className={open ? 'room-side room-side-open' : 'room-side'}>
      <div className="room-side-head">
        <h2>In the margin</h2>
        <p className="muted">Help with what you're reading, never ahead of it.</p>
      </div>
      <div className="room-side-body">
        {companion}
        <FocusCard camera={camera} seen={seen} />
      </div>
    </aside>
  )
}
