// Lazily extracted, cached paragraphs per page.
import { extractBlocks, type Block } from '../pdf/pageBlocks.ts'
import type { PdfDoc } from '../pdf/pdf.ts'

export function createBlockIndex(doc: PdfDoc) {
  const ready = new Map<number, Block[]>()
  const pending = new Map<number, Promise<Block[]>>()

  function load(n: number): Promise<Block[]> {
    let promise = pending.get(n)
    if (!promise) {
      promise = extractBlocks(doc, n).then((blocks) => {
        ready.set(n, blocks)
        return blocks
      })
      pending.set(n, promise)
      promise.catch(() => pending.delete(n))
    }
    return promise
  }

  return {
    load,
    /** Already extracted blocks only. */
    get: (n: number) => ready.get(n),
  }
}

export type BlockIndex = ReturnType<typeof createBlockIndex>
