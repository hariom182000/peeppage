import { openPdf } from '../reader/pdf/pdf.ts'

const WIDTH = 300 // enough for a sharp cover on a high-density screen

/** The first page as an image. Throws for damaged or password-protected files. */
export async function renderThumb(file: Blob): Promise<string> {
  let locked = false
  const task = openPdf(await file.arrayBuffer(), () => {
    locked = true
    void task.destroy()
  })
  try {
    const page = await (await task.promise).getPage(1)
    const viewport = page.getViewport({ scale: WIDTH / page.getViewport({ scale: 1 }).width })
    const canvas = Object.assign(document.createElement('canvas'), { width: viewport.width, height: viewport.height })
    await page.render({ canvas, viewport }).promise
    return canvas.toDataURL('image/jpeg', 0.85)
  } finally {
    if (!locked) await task.destroy()
  }
}
