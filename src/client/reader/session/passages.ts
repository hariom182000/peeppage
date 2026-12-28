// The paragraph level with a point on screen, for when the reader moves a card to the one they meant.
import { providePassages } from '../../roomSlots.ts'
import { buildPriorText } from '../pdf/priorText.ts'
import type { BlockIndex } from './blockIndex.ts'
import type { Locator } from './locator.ts'

export function servePassages(root: HTMLElement, blocks: BlockIndex, locator: Locator) {
  return providePassages(async (clientY) => {
    const area = root.getBoundingClientRect()
    const ref = locator.blockAt(area.left + area.width / 2, Math.max(area.top + 1, Math.min(clientY, area.bottom - 1)))
    const block = ref && blocks.get(ref.page)?.[ref.index]
    if (!ref || !block) return null
    const priorText = await buildPriorText(ref.page, async (n) => (await blocks.load(n)).map((b) => b.text).join('\n\n'))
    const { left, top, right, bottom } = block
    return { page: ref.page, box: { left, top, right, bottom }, activeBlock: block.text.slice(0, 2_000), priorText }
  })
}
