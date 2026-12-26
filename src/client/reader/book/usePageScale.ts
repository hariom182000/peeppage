import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { clamp, scrollToPosition, type Position } from '../session/pageScroll.ts'
import type { Size } from './inspectPdf.ts'

/** Fit-to-width scale times zoom; 0 until the view has been measured. */
export function usePageScale(
  scroller: RefObject<HTMLDivElement | null>,
  sizes: Size[],
  position: RefObject<Position>,
) {
  const [viewWidth, setViewWidth] = useState(0)
  const [zoom, setZoom] = useState(1)
  const widest = sizes.reduce((max, s) => Math.max(max, s.width), 1)
  const scale = viewWidth ? (clamp(viewWidth, 200, 768) / widest) * zoom : 0

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setViewWidth(Math.round(entry!.contentRect.width)))
    observer.observe(scroller.current!)
    return () => observer.disconnect()
  }, [scroller])

  // Restore on open, and keep the place when zooming or resizing.
  useLayoutEffect(() => {
    if (scale) scrollToPosition(scroller.current!, position.current)
  }, [scale, scroller, position])

  return {
    scale,
    zoomIn: () => setZoom((z) => Math.min(z * 1.2, 3)),
    zoomOut: () => setZoom((z) => Math.max(z / 1.2, 0.5)),
  }
}
