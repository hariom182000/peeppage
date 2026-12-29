import { TextLayer, type PdfDoc } from '../pdf/pdf.ts'
import { smoothSelection } from './smoothSelection.ts'

/** Draws a page's canvas and text layer into the hosts; the returned function cancels and removes them. */
export function renderPage(
  doc: PdfDoc,
  number: number,
  scale: number,
  canvasHost: HTMLElement,
  textHost: HTMLElement,
) {
  let cancelled = false
  let cancel = () => {}
  let forget = () => {}
  const canvas = document.createElement('canvas')
  const text = document.createElement('div')
  text.className = 'textLayer'

  async function render() {
    const page = await doc.getPage(number)
    if (cancelled) return
    const viewport = page.getViewport({ scale })
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(viewport.width * ratio)
    canvas.height = Math.floor(viewport.height * ratio)
    canvasHost.replaceChildren(canvas)
    textHost.replaceChildren(text)
    const task = page.render({ canvas, viewport, transform: [ratio, 0, 0, ratio, 0, 0] })
    cancel = () => task.cancel()
    await task.promise
    const content = await page.getTextContent()
    const layer = new TextLayer({ textContentSource: content, container: text, viewport })
    if (cancelled) return
    cancel = () => layer.cancel()
    await layer.render()
    if (!cancelled) forget = smoothSelection(text)
  }
  render().catch((error) => {
    if (!cancelled) console.warn(`page ${number} failed to render`, error)
  })

  return () => {
    cancelled = true
    cancel()
    forget()
    canvas.width = canvas.height = 0 // release bitmap memory
    canvas.remove()
    text.remove()
  }
}
