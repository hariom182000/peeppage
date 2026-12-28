// Wires progress saving, paragraph focus and attention snapshots to an open book.
import type { RefObject } from 'react'
import type { ReaderSnapshot } from '../../contract.ts'
import type { Loaded } from '../book/loadBook.ts'
import type { Gaze } from '../gaze/gaze.ts'
import { startAttentionLoop, type Status } from './attentionLoop.ts'
import { createBlockIndex } from './blockIndex.ts'
import { watchFocus } from './focus.ts'
import { createLocator } from './locator.ts'
import { lookAhead } from './lookAhead.ts'
import { servePassages } from './passages.ts'
import type { Position } from './pageScroll.ts'
import { trackProgress } from './progress.ts'
import { createSnapshotEmitter } from './snapshot.ts'
import { createTracker } from './tracker.ts'
import { createVitals } from './vitals.ts'

export type SessionOptions = {
  root: HTMLElement
  loaded: Loaded
  position: RefObject<Position>
  gaze: RefObject<Gaze | null>
  onSnapshot: (snapshot: ReaderSnapshot | null) => void
  onStatus: (status: Status) => void
}

/** Returns the function that ends the session. */
export function startSession({ root, loaded, position, gaze, onSnapshot, onStatus }: SessionOptions) {
  const abort = new AbortController()
  const { signal } = abort
  const tracker = createTracker()
  const vitals = createVitals()
  const blocks = createBlockIndex(loaded.doc)
  const locator = createLocator(root, blocks)
  const progress = trackProgress(root, loaded, position, signal)
  const focus = watchFocus(root, locator, signal, (block) => {
    tracker.update({ dt: 1000, block, active: true, offPage: false })
    emit()
  })
  const emit = createSnapshotEmitter({
    docId: loaded.book.docId,
    root,
    blocks,
    tracker,
    vitals,
    focus, locator,
    gaze,
    signal,
    publish: onSnapshot,
  })
  startAttentionLoop({
    root, tracker, vitals, blocks, locator, focus, gaze, position, progress, signal, emit, onStatus,
    onNoText: () => onSnapshot(null),
  })
  void progress.save()
  const stopServing = servePassages(root, blocks, locator)
  lookAhead(loaded.book.docId, root, blocks, position, signal) // after trackProgress, which moves `position`

  return () => {
    stopServing()
    abort.abort()
    void progress.save(true)
    onSnapshot(null)
  }
}
