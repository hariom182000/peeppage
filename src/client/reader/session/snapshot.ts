// Builds the reading context handed to the companion.
import type { RefObject } from 'react'
import type { ReaderSnapshot } from '../../contract.ts'
import type { Gaze } from '../gaze/gaze.ts'
import { buildPriorText } from '../pdf/priorText.ts'
import type { BlockIndex } from './blockIndex.ts'
import type { Focus } from './focus.ts'
import type { Locator } from './locator.ts'
import type { createTracker } from './tracker.ts'
import type { Vitals } from './vitals.ts'

const BLOCK_CAP = 2_000

type Options = {
  docId: string
  root: HTMLElement
  blocks: BlockIndex
  tracker: ReturnType<typeof createTracker>
  focus: Focus
  locator: Locator
  vitals: Vitals
  gaze: RefObject<Gaze | null>
  signal: AbortSignal
  publish: (snapshot: ReaderSnapshot) => void
}

export function createSnapshotEmitter(options: Options) {
  const { docId, root, blocks, tracker, vitals, focus, locator, gaze, signal, publish } = options
  const openedAt = performance.now()
  let latest = 0

  async function emit() {
    const ref = tracker.block
    const block = ref && blocks.get(ref.page)?.[ref.index]
    if (!ref || !block) return
    const seq = ++latest
    const { dwellMs, lookAwayMs, regressions } = tracker.sample()
    const signs = vitals.sample()
    const reading = gaze.current?.read(root.getBoundingClientRect())
    const source = reading && reading.kind !== 'unavailable' ? 'gaze' : 'scroll'
    // Never send a highlight from beyond the current page.
    const { selection } = focus
    const highlighted = selection && selection.page <= ref.page ? selection.text : undefined
    const msSinceLastInterrupt = Math.round(performance.now() - openedAt)
    const pageWidth = root.querySelector(`[data-page="${ref.page}"]`)?.clientWidth ?? 0
    const sweeps = source === 'gaze' ? gaze.current!.sweeps((block.right - block.left) * pageWidth) : 0
    const screenWords = locator.screenWords()
    const ahead = await Promise.all(
      [ref.page, ref.page + 1, ref.page + 2].map(async (page) => ({
        page,
        // Past the last page there is nothing to load.
        paragraphs: (await blocks.load(page).catch(() => [])).slice(0, 20).map((b) => b.text.slice(0, 600)),
      })),
    )
    const priorText = await buildPriorText(ref.page, async (n) =>
      (await blocks.load(n)).map((b) => b.text).join('\n\n'),
    )
    if (signal.aborted || seq !== latest) return
    publish({
      docId,
      page: ref.page,
      block: ref.index,
      box: { left: block.left, top: block.top, right: block.right, bottom: block.bottom },
      screenWords,
      sweeps,
      ahead,
      pageBlocks: blocks.get(ref.page)!.slice(0, 20).map((b) => b.text.slice(0, 600)),
      activeBlock: block.text.slice(0, BLOCK_CAP),
      priorText,
      selection: highlighted,
      signals: {
        source,
        dwellMs,
        lookAwayMs: source === 'gaze' ? lookAwayMs : 0,
        regressions,
        ...signs,
        msSinceLastInterrupt,
        usualMsPerWord: 0, // filled in from history by the companion
        patience: 1,
      },
    })
  }

  return () => void emit().catch((e) => console.warn('snapshot failed', e))
}
