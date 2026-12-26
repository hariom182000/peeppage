// pdf.js setup. All helper assets are served from this origin (public/pdfjs), not a CDN.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export const { TextLayer } = pdfjs
export type PdfDoc = pdfjs.PDFDocumentProxy

export type OnPassword = (submit: (password: string) => void, wrong: boolean) => void

export function openPdf(data: ArrayBuffer, onPassword: OnPassword) {
  const task = pdfjs.getDocument({
    data,
    cMapUrl: '/pdfjs/cmaps/',
    standardFontDataUrl: '/pdfjs/standard_fonts/',
    wasmUrl: '/pdfjs/wasm/',
    iccUrl: '/pdfjs/iccs/',
  })
  task.onPassword = (submit: (password: string) => void, reason: number) =>
    onPassword(submit, reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD)
  return task
}
