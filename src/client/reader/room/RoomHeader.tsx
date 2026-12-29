import type { Ref } from 'react'
import { Mark } from '../../ui/Brand.tsx'
import { Icon } from '../../ui/icons.tsx'
import { ThemeToggle } from '../../ui/ThemeToggle.tsx'
import { EyeToggle } from '../gaze/EyeToggle.tsx'
import type { Camera } from '../gaze/useCamera.ts'
import type { GazeHealth } from '../gaze/useGazeHealth.ts'

type Props = {
  title: string | undefined
  navRef: Ref<HTMLDivElement> // slot the open book fills with its page indicator
  zoomRef: Ref<HTMLDivElement> // and with its zoom buttons
  camera: Camera
  health: GazeHealth
  onBack: () => void
}

export function RoomHeader({ title, navRef, zoomRef, camera, health, onBack }: Props) {
  return (
    <header className="room-header">
      <div className="room-title">
        <Mark size={32} />
        <button className="icon-btn" onClick={onBack} aria-label="Go to home" title="Home">
          <Icon name="home" size={18} />
        </button>
        <p className="room-book" title={title}>{title}</p>
      </div>
      <div className="room-nav" ref={navRef} />
      <div className="room-tools">
        <div className="room-zoom" ref={zoomRef} />
        <EyeToggle camera={camera} health={health} />
        <ThemeToggle />
      </div>
    </header>
  )
}
