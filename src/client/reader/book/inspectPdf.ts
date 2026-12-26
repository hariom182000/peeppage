import type { PdfDoc } from '../pdf/pdf.ts'

export type Size = { width: number; height: number }

const BATCH = 50

/** Unscaled size of every page, fetched in batches. */
export async function measurePages(doc: PdfDoc): Promise<Size[]> {
  const sizes: Size[] = []
  for (let start = 1; start <= doc.numPages; start += BATCH) {
    const count = Math.min(BATCH, doc.numPages - start + 1)
    const batch = Array.from({ length: count }, async (_, i) => {
      const { width, height } = (await doc.getPage(start + i)).getViewport({ scale: 1 })
      return { width, height }
    })
    sizes.push(...(await Promise.all(batch)))
  }
  return sizes
}

/** True when none of the first five pages has any text. */
export async function isScanned(doc: PdfDoc): Promise<boolean> {
  for (let n = 1; n <= Math.min(5, doc.numPages); n++) {
    const content = await (await doc.getPage(n)).getTextContent()
    if (content.items.some((item) => 'str' in item && item.str.trim())) return false
  }
  return true
}
