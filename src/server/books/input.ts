import type { BookProgressInput } from '../../shared/types.ts'

export const isDocId = (id: string) => /^[A-Za-z0-9._:-]{1,128}$/.test(id)

const isInt = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max

const isBetween = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && value >= min && value <= max

/** Returns the cleaned input, or the name of the first invalid field. */
export function parseBook(body: unknown): BookProgressInput | string {
  if (typeof body !== 'object' || body === null) return 'body'
  const fields = body as Record<string, unknown>
  const { fileFingerprint, title, pageCount, lastPage, scrollRatio, secondsRead } = fields
  if (typeof fileFingerprint !== 'string' || !/^[0-9a-f]{64}$/i.test(fileFingerprint)) {
    return 'fileFingerprint'
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 500) return 'title'
  if (!isInt(pageCount, 1, 100_000)) return 'pageCount'
  if (!isInt(lastPage, 1, pageCount)) return 'lastPage'
  if (!isBetween(scrollRatio, 0, 1)) return 'scrollRatio'
  if (!isBetween(secondsRead, 0, 1e9)) return 'secondsRead'
  return {
    fileFingerprint: fileFingerprint.toLowerCase(),
    title: title.trim(),
    pageCount,
    lastPage,
    scrollRatio,
    secondsRead: Math.floor(secondsRead),
  }
}
