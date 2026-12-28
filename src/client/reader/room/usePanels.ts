import { useEffect, useState } from 'react'
import { onOpenMargin } from '../../roomSlots.ts'

export type Panel = 'shelf' | 'margin'

const ROOM_FOR = { shelf: 1280, margin: 1024 } // narrower than this, a panel lies over the page
const overlays = () => innerWidth < ROOM_FOR.shelf

function initial(panel: Panel) {
  if (innerWidth < ROOM_FOR[panel]) return false
  return localStorage.getItem(`peeppage-${panel}`) !== 'hidden'
}

/** Which side panels show. The choice is remembered where they sit beside the page. */
export function usePanels() {
  const [open, setOpen] = useState(() => ({ shelf: initial('shelf'), margin: initial('margin') }))

  function set(panel: Panel, shown: boolean) {
    if (innerWidth >= ROOM_FOR[panel]) localStorage.setItem(`peeppage-${panel}`, shown ? 'shown' : 'hidden')
    // Two panels over a narrow page would bury it.
    setOpen((now) => (shown && overlays() ? { shelf: false, margin: false, [panel]: true } : { ...now, [panel]: shown }))
  }
  /** Closes whatever is lying over the page. */
  const dismiss = () => setOpen((now) => ({
    shelf: now.shelf && innerWidth >= ROOM_FOR.shelf,
    margin: now.margin && innerWidth >= ROOM_FOR.margin,
  }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss()
    addEventListener('keydown', onKey)
    const stop = onOpenMargin(() => set('margin', true))
    return () => {
      removeEventListener('keydown', onKey)
      stop()
    }
  }, [])

  return { open, set, dismiss }
}
