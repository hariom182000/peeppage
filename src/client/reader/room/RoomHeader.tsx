import type { Ref } from 'react'
import { Mark } from '../../ui/Brand.tsx'
import { Icon } from '../../ui/icons.tsx'
import { ThemeToggle } from '../../ui/ThemeToggle.tsx'
import { EyeToggle } from '../gaze/EyeToggle.tsx'
import type { Camera } from '../gaze/useCamera.ts'

type Props = {
  title: string | undefined
  navRef: Ref<HTMLDivElement> // slot the open book fills with its page indicator
  camera: Camera
  panelOpen: boolean
  onTogglePanel: () => void
  onBack: () => void
}

export function RoomHeader({ title, navRef, camera, panelOpen, onTogglePanel, onBack }: Props) {
  return (
    <header className="room-header">
      <div className="room-title">
        <Mark size={32} />
        <button className="btn btn-quiet room-home" onClick={onBack} aria-label="Go to home">
          <Icon name="home" size={16} />
          <span>Home</span>
        </button>
        <p className="room-book" title={title}>{title}</p>
      </div>
      <div className="room-nav" ref={navRef} />
      <div className="room-tools">
        <EyeToggle camera={camera} />
        <ThemeToggle />
        <button
          className="icon-btn room-panel-toggle"
          onClick={onTogglePanel}
          aria-expanded={panelOpen}
          aria-label="Reading companion"
        >
          <Icon name="panel" />
        </button>
      </div>
    </header>
  )
}
