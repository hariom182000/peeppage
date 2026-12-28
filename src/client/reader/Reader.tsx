// The reading room: header, shelf rail, the open PDF, the companion panel and camera setup.
import { useState, type ReactNode } from 'react'
import type { ReaderSnapshot } from '../contract.ts'
import type { Library } from '../books/useLibrary.ts'
import { fileDrop } from '../ui/fileDrop.ts'
import { ConsentDialog } from './ConsentDialog.tsx'
import { BookView } from './book/BookView.tsx'
import { EyeNotice } from './gaze/EyeNotice.tsx'
import { EyeSetup } from './gaze/EyeSetup.tsx'
import { useAutoStart } from './gaze/useAutoStart.ts'
import { useCamera } from './gaze/useCamera.ts'
import { useGazeHealth } from './gaze/useGazeHealth.ts'
import { ToolsSlot } from '../roomSlots.ts'
import { PanelTab } from './room/PanelTab.tsx'
import { RoomHeader } from './room/RoomHeader.tsx'
import { usePanels } from './room/usePanels.ts'
import { RoomShelf } from './room/RoomShelf.tsx'
import { SidePanel } from './room/SidePanel.tsx'
import { useConsent } from './useConsent.ts'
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
  const [zoomSlot, setZoomSlot] = useState<HTMLElement | null>(null)
  const { open, set, dismiss } = usePanels()
  const camera = useCamera()
  const health = useGazeHealth(camera)
  const settingUp = camera.status === 'starting' || camera.status === 'calibrating'
  const publish = usePublisher(onSnapshot, settingUp)
  const { consent, agree } = useConsent()
  useAutoStart(camera.turnOn, Boolean(consent?.camera))

  const add = async (files: File[]) => {
    const key = await library.addFiles(files)
    if (key) onOpen(key)
  }

  return (
    <ToolsSlot.Provider value={zoomSlot}>
    <div className={`room${open.shelf ? ' with-shelf' : ''}${open.margin ? ' with-margin' : ''}`} {...fileDrop(add)}>
      <RoomHeader
        title={library.books.find((b) => b.key === bookKey)?.title}
        navRef={setNav}
        zoomRef={setZoomSlot}
        camera={camera}
        seen={health.seen}
        onBack={onBack}
      />
      <RoomShelf
        open={open.shelf}
        library={library}
        bookKey={bookKey}
        email={email}
        onLogout={onLogout}
        onClose={() => set('shelf', false)}
        onOpen={(key) => {
          dismiss()
          onOpen(key)
        }}
        onFiles={add}
      />
      <main className="room-main" onPointerDown={dismiss}>
        <EyeNotice camera={camera} health={health} />
        <BookView key={bookKey} bookKey={bookKey} nav={nav} gaze={camera.gaze} onSnapshot={publish} />
      </main>
      <SidePanel open={open.margin} companion={companion} camera={camera} onClose={() => set('margin', false)} />
      {!open.shelf && <PanelTab side="shelf" onOpen={() => set('shelf', true)} />}
      {!open.margin && <PanelTab side="margin" onOpen={() => set('margin', true)} />}
      <EyeSetup camera={camera} />
      {consent && !consent.asked && <ConsentDialog onChoose={agree} />}
    </div>
    </ToolsSlot.Provider>
  )
}
