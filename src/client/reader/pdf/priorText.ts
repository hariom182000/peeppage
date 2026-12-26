const PRIOR_TEXT_CAP = 24_000

/**
 * Text of pages 1..page, never later ones, each page headed by a `[Page N]` line (the server relies on it).
 * Trimmed from the start to `cap` characters; the first partial page keeps its marker.
 * Walks backwards so only as many pages as needed get extracted.
 */
export async function buildPriorText(
  page: number,
  pageText: (page: number) => Promise<string>,
  cap = PRIOR_TEXT_CAP,
): Promise<string> {
  let out = ''
  for (let n = page; n >= 1; n--) {
    // Book text must not be able to pose as a page marker.
    const body = (await pageText(n)).replace(/\[(Page\s+\d+)\]/gi, '($1)')
    if (!body) continue
    const marker = `[Page ${n}]\n`
    const tail = out ? `\n\n${out}` : ''
    if (marker.length + body.length + tail.length <= cap) {
      out = marker + body + tail
      continue
    }
    const room = cap - marker.length - tail.length
    if (room > 0) {
      let cut = body.slice(-room)
      // Don't start mid-word.
      if (!/\s/.test(body[body.length - room - 1]!)) cut = cut.replace(/^\S*(\s+|$)/, '')
      cut = cut.trimStart()
      if (cut) out = marker + cut + tail
    }
    break
  }
  return out
}
