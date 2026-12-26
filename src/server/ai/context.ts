import type { ReadingContext } from '../../shared/types.ts'
import { record } from './record.ts'

export const MAX_JSON_BYTES = 2 * 1024 * 1024
export const MAX_BLOCK = 4_000

export const isPage = (v: unknown): v is number =>
  Number.isSafeInteger(v) && (v as number) >= 1 && (v as number) <= 100_000

export function parseContext(body: unknown): ReadingContext | null {
  const { page, activeBlock, priorText } = record(body)
  if (!isPage(page) || typeof activeBlock !== 'string' || typeof priorText !== 'string') return null
  if (!activeBlock.trim() && !priorText.trim()) return null
  return { page, activeBlock: activeBlock.slice(0, MAX_BLOCK), priorText }
}
