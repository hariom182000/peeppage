import type { Status } from '../session/attentionLoop.ts'

type Props = { status: Status; scanned: boolean; onZoomIn: () => void; onZoomOut: () => void }

export function ReaderStatus({ status, scanned, onZoomIn, onZoomOut }: Props) {
  return (
    <>
      <div className="reader-status">
        <span className={`eyebrow reader-source reader-source-${status.source}`}>
          {status.source === 'gaze' ? 'Following your gaze' : 'Following your scroll'}
        </span>
        <button className="icon-btn" onClick={onZoomOut} aria-label="Zoom out">−</button>
        <button className="icon-btn" onClick={onZoomIn} aria-label="Zoom in">+</button>
      </div>
      {(scanned || status.noText) && (
        <p className="reader-notice">
          {scanned ? 'This PDF looks scanned: it has' : 'This page has'} no selectable text,{' '}
          so reading help is unavailable here.
        </p>
      )}
    </>
  )
}
