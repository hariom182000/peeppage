// What the gate, assist and check-in flows share.
import type { History } from './history.ts'
import type { ReaderSnapshot } from '../contract.ts'
import type { Store } from './store.ts'
import type { State } from './types.ts'

export type Core = {
  store: Store<State>
  history: History
  reading: { snapshot: ReaderSnapshot | null; at: number }
  pacing: { lastInterruptAt: number; cooldownUntil: number }
  switchedOff(error: unknown): boolean // true when the failure means AI is off altogether
}

export const isVisible = () => document.visibilityState === 'visible'
