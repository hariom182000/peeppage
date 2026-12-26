// Reads a stored PDF, measures it and picks where to resume.
import type { BookProgress } from '../../../shared/types.ts'
import { openPdf, type OnPassword, type PdfDoc } from '../pdf/pdf.ts'
import { getFile, getLocal, type LocalBook } from '../storage/books.ts'
import { fetchProgress } from '../storage/sync.ts'
import { isScanned, measurePages, type Size } from './inspectPdf.ts'
import { resumeBook } from './resumeBook.ts'

export type Loaded = {
  doc: PdfDoc
  sizes: Size[]
  book: LocalBook
  remoteUnknown: boolean // server progress could not be read
  scanned: boolean
}

export async function loadBook(key: string, signal: AbortSignal, onPassword: OnPassword): Promise<Loaded> {
  const [local, file] = await Promise.all([getLocal(key), getFile(key)])
  if (!local || !file) throw new Error('This file is no longer stored on this device. Open it again.')
  const data = await file.arrayBuffer()
  signal.throwIfAborted()

  const task = openPdf(data, (submit, wrong) => {
    if (!signal.aborted) onPassword(submit, wrong)
  })
  signal.addEventListener('abort', () => void task.destroy())
  const remote = fetchProgress(local.docId).then(
    (server) => ({ server, unknown: false }),
    () => ({ server: null as BookProgress | null, unknown: true }),
  )
  const doc = await task.promise
  const sizes = await measurePages(doc)
  const scanned = await isScanned(doc)
  const { server, unknown } = await remote
  return { doc, sizes, scanned, remoteUnknown: unknown, book: resumeBook(local, server, doc.numPages) }
}

export function openErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'Could not open this PDF.'
  if (error.name === 'InvalidPDFException') return 'This file is damaged or is not a PDF.'
  if (error.name === 'PasswordException') return 'A password is needed to open this PDF.'
  return error.message
}
