import { useContext } from 'react'
import { createPortal } from 'react-dom'
import { ToolsSlot } from '../../roomSlots.ts'
import type { Status } from '../session/attentionLoop.ts'

type Props = { status: Status; scanned: boolean; onZoomIn: () => void; onZoomOut: () => void }

export function ReaderStatus({ status, scanned, onZoomIn, onZoomOut }: Props) {
  const slot = useContext(ToolsSlot)
  return (
    <>
      {slot && createPortal(
        <>
          <button className="icon-btn" onClick={onZoomOut} aria-label="Zoom out" title="Zoom out">−</button>
          <button className="icon-btn" onClick={onZoomIn} aria-label="Zoom in" title="Zoom in">+</button>
        </>,
        slot,
      )}
      {(scanned || status.noText) && (
        <p className="reader-notice">
          {scanned ? 'This PDF looks scanned: it has' : 'This page has'} no selectable text,{' '}
          so reading help is unavailable here.
        </p>
      )}
    </>
  )
}
