// pdf.js text items -> visual lines.

export type TextItem = { str: string; transform: number[]; width: number; height: number }
export type Line = { text: string; x0: number; x1: number; y: number; h: number }

export function toLines(items: TextItem[]): Line[] {
  const lines: Line[] = []
  let line: Line | undefined
  for (const item of items) {
    if (!item.str.trim()) continue
    const x = item.transform[4]!
    const y = item.transform[5]!
    const h = item.height || Math.hypot(item.transform[2]!, item.transform[3]!) || 10
    const gap = line ? x - line.x1 : 0
    if (line && Math.abs(y - line.y) < 0.5 * Math.max(h, line.h) && gap > -2 * h && gap < 3 * h) {
      const space = gap > 0.15 * h && !line.text.endsWith(' ') && !item.str.startsWith(' ')
      line.text += (space ? ' ' : '') + item.str
      line.x1 = Math.max(line.x1, x + item.width)
      line.h = Math.max(line.h, h)
    } else {
      line = { text: item.str, x0: x, x1: x + item.width, y, h }
      lines.push(line)
    }
  }
  return lines
}
