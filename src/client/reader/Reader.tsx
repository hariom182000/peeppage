// The reading room: header, shelf rail, the open PDF, the companion panel and camera setup.
import { useState, type ReactNode } from 'react'
import type { ReaderSnapshot } from '../contract.ts'
import type { Library } from '../books/useLibrary.ts'
import { fileDrop } from '../ui/fileDrop.ts'
import { BookView } from './book/BookView.tsx'
import { EyeNotice } from './gaze/EyeNotice.tsx'
import { EyeSetup } from './gaze/EyeSetup.tsx'
import { useAutoStart } from './gaze/useAutoStart.ts'
import { useCamera } from './gaze/useCamera.ts'
import { useGazeHealth } from './gaze/useGazeHealth.ts'
import { RoomHeader } from './room/RoomHeader.tsx'
import { RoomShelf } from './room/RoomShelf.tsx'
import { SidePanel } from './room/SidePanel.tsx'
import { usePublisher } from './usePublisher.ts'
import './reader.css'
import './pdf.css'
import './eye.css'

type Props = {
  library: Library
  bookKey: string
  email: string
  onOpen: (key: string) => void
  onBack: () => void
  onLogout: () => void
  onSnapshot: (snapshot: ReaderSnapshot | null) => void
  companion: ReactNode
}

export function Reader(props: Props) {
  const { library, bookKey, email, onOpen, onBack, onLogout, onSnapshot, companion } = props
  const [nav, setNav] = useState<HTMLElement | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const camera = useCamera()
  const health = useGazeHealth(camera)
  const settingUp = camera.status === 'starting' || camera.status === 'calibrating'
  const publish = usePublisher(onSnapshot, settingUp)
  useAutoStart(camera.turnOn)

  const add = async (files: File[]) => {
    const key = await library.addFiles(files)
    if (key) onOpen(key)
  }

  return (
    <div className="room" {...fileDrop(add)}>
      <RoomHeader
        title={library.books.find((b) => b.key === bookKey)?.title}
        navRef={setNav}
        camera={camera}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((open) => !open)}
        onBack={onBack}
      />
      <RoomShelf
        library={library}
        bookKey={bookKey}
        email={email}
        onOpen={onOpen}
        onFiles={add}
        onLogout={onLogout}
      />
      <main className="room-main">
        <EyeNotice camera={camera} health={health} />
        <BookView key={bookKey} bookKey={bookKey} nav={nav} gaze={camera.gaze} onSnapshot={publish} />
      </main>
      <SidePanel open={panelOpen} companion={companion} camera={camera} seen={health.seen} />
      <EyeSetup camera={camera} />
    </div>
  )
}
