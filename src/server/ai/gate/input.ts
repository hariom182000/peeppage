import type { AttentionSignals, GateRequest } from '../../../shared/types.ts'
import { isPage, MAX_BLOCK } from '../context.ts'
import { record } from '../record.ts'

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0

export function parseGate(body: unknown): GateRequest | null {
  const { signals, page, activeBlock } = record(body)
  const { source, dwellMs, lookAwayMs, regressions, msSinceLastInterrupt } = record(signals)
  if (!isPage(page) || typeof activeBlock !== 'string') return null
  if (source !== 'gaze' && source !== 'scroll') return null
  if (!isCount(dwellMs) || !isCount(lookAwayMs) || !isCount(regressions) || !isCount(msSinceLastInterrupt)) {
    return null
  }
  const clean: AttentionSignals = { source, dwellMs, lookAwayMs, regressions, msSinceLastInterrupt }
  return { signals: clean, page, activeBlock: activeBlock.slice(0, MAX_BLOCK) }
}
