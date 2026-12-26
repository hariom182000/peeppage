// Visual lines -> paragraphs.
import { toLines, type Line, type TextItem } from './lines.ts'

/** Box is in PDF user space (y grows upwards). */
type Box = [x0: number, y0: number, x1: number, y1: number]
export type Paragraph = { text: string; box: Box }
type Draft = Paragraph & { minX: number; count: number; last: Line }

/** Typical distance between successive baselines; used to spot paragraph gaps. */
function linePitch(lines: Line[]): number {
  const gaps: number[] = []
  for (let i = 1; i < lines.length; i++) {
    const gap = lines[i - 1]!.y - lines[i]!.y
    if (gap > 0 && gap < 3 * lines[i]!.h) gaps.push(gap)
  }
  gaps.sort((a, b) => a - b)
  return gaps[Math.floor((gaps.length - 1) / 2)] ?? 0
}

function joinLines(a: string, b: string): string {
  const left = a.trimEnd()
  const right = b.trimStart()
  if (/\p{L}-$/u.test(left) && /^\p{Ll}/u.test(right)) return left.slice(0, -1) + right
  return `${left} ${right}`
}

function startsParagraph(para: Draft, line: Line, pitch: number): boolean {
  const gap = para.last.y - line.y
  return (
    gap <= 0 || // jumped up: new column or floating element
    gap > (pitch ? pitch * 1.4 : line.h * 1.8) ||
    Math.abs(line.h - para.last.h) > 0.2 * para.last.h ||
    line.x0 > para.box[2] || line.x1 < para.box[0] || // no horizontal overlap
    (para.count > 1 && line.x0 - para.minX > 0.8 * line.h) // first-line indent
  )
}

const lineBox = (line: Line): Box => [line.x0, line.y - 0.25 * line.h, line.x1, line.y + line.h]

function extend(para: Draft, line: Line) {
  const [x0, y0, x1, y1] = para.box
  const [left, bottom, right, top] = lineBox(line)
  para.text = joinLines(para.text, line.text)
  para.box = [Math.min(x0, left), Math.min(y0, bottom), Math.max(x1, right), Math.max(y1, top)]
  para.minX = Math.min(para.minX, line.x0)
  para.count++
  para.last = line
}

export function groupParagraphs(items: TextItem[]): Paragraph[] {
  const lines = toLines(items)
  const pitch = linePitch(lines)
  const drafts: Draft[] = []
  for (const line of lines) {
    const para = drafts.at(-1)
    if (para && !startsParagraph(para, line, pitch)) extend(para, line)
    else drafts.push({ text: line.text.trim(), box: lineBox(line), minX: line.x0, count: 1, last: line })
  }
  return drafts.map((p) => ({ text: p.text.replace(/\s+/g, ' ').trim(), box: p.box }))
}
