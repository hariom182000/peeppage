// The scrollable pages of a loaded PDF, with page navigation and zoom.
import { useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import type { ReaderSnapshot } from '../../contract.ts'
import type { Gaze } from '../gaze/gaze.ts'
import type { Position } from '../session/pageScroll.ts'
import { useReadingSession } from '../session/useReadingSession.ts'
import type { Loaded } from './loadBook.ts'
import { PageNav } from './PageNav.tsx'
import { PageView } from './PageView.tsx'
import { ReaderStatus } from './ReaderStatus.tsx'
import { usePageScale } from './usePageScale.ts'
import { useReadMarks } from './useReadMarks.ts'

type Props = {
  loaded: Loaded
  nav: HTMLElement | null
  gaze: RefObject<Gaze | null>
  onSnapshot: (snapshot: ReaderSnapshot | null) => void
}

export function Pages({ loaded, nav, gaze, onSnapshot }: Props) {
  const { doc, sizes, scanned, book } = loaded
  const scroller = useRef<HTMLDivElement>(null)
  const position = useRef<Position>({ page: book.lastPage, ratio: book.scrollRatio })
  const { scale, zoomIn, zoomOut } = usePageScale(scroller, sizes, position)
  const session = { scroller, ready: scale > 0, loaded, position, gaze, onSnapshot }
  const { status, goTo } = useReadingSession(session)
  const isRead = useReadMarks(book.docId)

  return (
    <>
      {nav && createPortal(<PageNav page={status.page} count={doc.numPages} onGoTo={goTo} />, nav)}
      <ReaderStatus status={status} scanned={scanned} onZoomIn={zoomIn} onZoomOut={zoomOut} />
      <div ref={scroller} className="reader-scroll" tabIndex={0}>
        {scale > 0 && sizes.map((size, i) => (
          <PageView
            key={i}
            doc={doc}
            number={i + 1}
            read={isRead(i + 1)}
            scale={scale}
            width={size.width * scale}
            height={size.height * scale}
          />
        ))}
      </div>
    </>
  )
}
