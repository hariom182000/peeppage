// The paragraphs of one page, positioned relative to the rendered page.
import type { TextItem } from './lines.ts'
import { groupParagraphs } from './paragraphs.ts'
import type { PdfDoc } from './pdf.ts'

/** A paragraph with its box as fractions of the page, origin top-left. */
export type Block = { text: string; left: number; top: number; right: number; bottom: number }

export async function extractBlocks(doc: PdfDoc, n: number): Promise<Block[]> {
  const page = await doc.getPage(n)
  const viewport = page.getViewport({ scale: 1 })
  const content = await page.getTextContent()
  const items = content.items.filter((i) => 'str' in i) as TextItem[]
  const blocks = groupParagraphs(items).map(({ text, box }) => {
    const [ax, ay] = viewport.convertToViewportPoint(box[0], box[1]) as number[]
    const [bx, by] = viewport.convertToViewportPoint(box[2], box[3]) as number[]
    return {
      text,
      left: Math.min(ax!, bx!) / viewport.width,
      right: Math.max(ax!, bx!) / viewport.width,
      top: Math.min(ay!, by!) / viewport.height,
      bottom: Math.max(ay!, by!) / viewport.height,
    }
  })
  return blocks.filter((block) => !isMargin(block))
}

/** A running head, page number or publisher's line: short, and hard against the top or bottom edge. */
const isMargin = ({ text, top, bottom }: Block) => text.split(/\s+/).length <= 15 && (bottom <= 0.085 || top >= 0.915)

/** Index of the block closest to a point given in page fractions, or -1 for a page without text. */
export function nearestBlock(blocks: Block[], x: number, y: number): number {
  let best = -1
  let bestDistance = Infinity
  blocks.forEach((b, i) => {
    const dy = Math.max(b.top - y, 0, y - b.bottom)
    const dx = Math.max(b.left - x, 0, x - b.right)
    const distance = dy * 4 + dx // vertical position matters most
    if (distance < bestDistance) [best, bestDistance] = [i, distance]
  })
  return best
}
