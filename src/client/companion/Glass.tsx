// The one surface that comes over the page: a small pill for a nudge, a card for something to read.
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Pointer } from './Pointer.tsx'
import { Spotlight } from './Spotlight.tsx'
import { pageElement, useBeside, type Anchor } from './useBeside.ts'
import { useDrag } from './useDrag.ts'
import { useLens } from './useLens.ts'
import './glass.css'

type Props = {
  shape: 'pill' | 'card'
  anchor?: Anchor // the paragraph to light up while this is open
  quotes?: string[] // words to mark in it, instead of the whole paragraph
  onClose: () => void
  onDrag?: (clientY: number) => void // given, the card can be moved to another paragraph
  children: ReactNode
}

const NO_QUOTES: string[] = []

export function Glass({ shape, anchor, quotes = NO_QUOTES, onClose, onDrag, children }: Props) {
  const { dragged, handlers } = useDrag(onDrag)
  const root = useRef<HTMLDivElement>(null)
  const placed = useBeside(root, shape === 'card' ? anchor : undefined, quotes)
  const page = anchor ? pageElement(anchor.page) : null
  useLens(root)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  const style = placed && { left: placed.left, top: placed.top, width: placed.width, maxHeight: `calc(100vh - ${placed.top + 12}px)`, ...dragged }
  return (
    <>
      {page && anchor && createPortal(<Spotlight page={page} box={anchor.box} quotes={quotes} />, page)}
      {createPortal(
        <>
          <div ref={root} className={`nudge nudge-${shape}${placed ? ' nudge-beside' : ''}${dragged ? ' nudge-dragged' : ''}`} style={style} role="status" {...handlers}>{children}</div>
          {placed && !placed.lost && !dragged && <Pointer {...placed.arrow} />}
        </>,
        document.body,
      )}
    </>
  )
}
