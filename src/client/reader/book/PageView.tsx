import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { PdfDoc } from '../pdf/pdf.ts'
import { renderPage } from './renderPage.ts'

type Props = { doc: PdfDoc; number: number; width: number; height: number; scale: number; read: boolean }

/** A page placeholder that renders its canvas and text layer only while near the viewport. */
export const PageView = memo(function PageView({ doc, number, width, height, scale, read }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const textHost = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry!.isIntersecting), {
      root: root.current!.parentElement,
      rootMargin: '100% 0px',
    })
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (near) return renderPage(doc, number, scale, canvasHost.current!, textHost.current!)
  }, [doc, number, scale, near])

  const style = {
    width,
    height,
    '--total-scale-factor': scale,
    '--scale-round-x': '1px',
    '--scale-round-y': '1px',
  }
  return (
    <div ref={root} className="reader-page" data-page={number} style={style as CSSProperties}>
      <div ref={canvasHost} />
      <div ref={textHost} />
      {read && <span className="read-tick" role="img" aria-label="Read" title="You've read this page">✓</span>}
    </div>
  )
})
