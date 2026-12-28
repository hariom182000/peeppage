// Samples the reader's attention twice a second.
import type { RefObject } from 'react'
import type { Gaze } from '../gaze/gaze.ts'
import type { GazeReading } from '../gaze/reading.ts'
import type { BlockIndex } from './blockIndex.ts'
import type { Focus } from './focus.ts'
import type { Locator } from './locator.ts'
import type { Position } from './pageScroll.ts'
import type { Progress } from './progress.ts'
import type { Vitals } from './vitals.ts'
import type { createTracker } from './tracker.ts'

export type Status = { page: number; noText: boolean; source: 'gaze' | 'scroll' }

type Options = {
  root: HTMLElement
  tracker: ReturnType<typeof createTracker>
  blocks: BlockIndex
  vitals: Vitals
  locator: Locator
  focus: Focus
  gaze: RefObject<Gaze | null>
  position: RefObject<Position>
  progress: Progress
  signal: AbortSignal
  emit: () => void
  onNoText: () => void
  onStatus: (status: Status) => void
}

const IDLE_MS = 90_000
const TICK_MS = 500
const EMIT_MS = 2_000
const INPUT_EVENTS = ['pointermove', 'keydown', 'wheel', 'touchstart', 'pointerdown']

export function startAttentionLoop(options: Options) {
  const { root, tracker, vitals, blocks, locator, focus, gaze, position, progress, signal } = options
  let lastInput = performance.now()
  let lastTick = lastInput
  let lastEmit = lastInput

  const onInput = () => (lastInput = performance.now())
  INPUT_EVENTS.forEach((type) => window.addEventListener(type, onInput, { passive: true, signal }))
  root.addEventListener('scroll', onInput, { passive: true, signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.visibilityState !== 'hidden') lastTick = lastInput = performance.now()
    },
    { signal },
  )

  function currentBlock(reading: GazeReading) {
    if (focus.pinned) return focus.pinned
    if (reading.kind !== 'on') return locator.readingLine()
    return locator.blockAt(reading.x, reading.y) ?? tracker.block
  }

  function tick() {
    const now = performance.now()
    const dt = Math.min(now - lastTick, 1500) // timers are throttled or suspended at times
    lastTick = now
    if (document.visibilityState !== 'visible') return
    const reading = gaze.current?.read(root.getBoundingClientRect()) ?? { kind: 'unavailable' as const }
    const offPage = reading.kind === 'away'
    const { headAway, shut } = vitals.update(gaze.current?.face(), dt)
    const active = !offPage && !headAway && !shut && (reading.kind === 'on' || now - lastInput < IDLE_MS)
    tracker.update({ dt, block: currentBlock(reading), active, offPage })
    if (active) progress.addReadingTime(dt / 1000)

    const noText = blocks.get(position.current.page)?.length === 0
    options.onStatus({
      page: tracker.block?.page ?? position.current.page,
      noText,
      source: reading.kind !== 'unavailable' && gaze.current?.latest() ? 'gaze' : 'scroll',
    })

    // Emitted even when idle, so consumers don't treat the snapshot as stale.
    if (now - lastEmit < EMIT_MS) return
    lastEmit = now
    if (noText) options.onNoText()
    else options.emit()
  }

  const ticker = window.setInterval(tick, TICK_MS)
  signal.addEventListener('abort', () => clearInterval(ticker))
}
