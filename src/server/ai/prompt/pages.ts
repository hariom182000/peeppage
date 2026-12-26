// Spoiler protection: what the reader has read, and where a quote sits in it.

// Optional convention: the client prefixes each page's text with "[Page N]".
const marker = () => /^\[Page (\d+)\][ \t]*$/gm

/** Drops anything after a marker for a page the reader has not reached. */
export function upToPage(priorText: string, page: number): string {
  for (const m of priorText.matchAll(marker())) {
    if (Number(m[1]) > page) return priorText.slice(0, m.index)
  }
  return priorText
}

const normalize = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()

export const contains = (haystack: string, needle: string) => normalize(haystack).includes(normalize(needle))

/**
 * Finds a model-supplied quote in the text. Returns null when it is not there
 * (the model made it up); otherwise the page it is on, or undefined when the
 * text has no page markers.
 */
export function locate(priorText: string, quote: string): { page: number | undefined } | null {
  if (normalize(quote).length < 8) return null
  const marks = [...priorText.matchAll(marker())]
  if (!marks.length) return contains(priorText, quote) ? { page: undefined } : null
  // Text before the first marker is the tail of the previous page (truncation).
  const head = priorText.slice(0, marks[0].index)
  if (contains(head, quote)) return { page: Math.max(1, Number(marks[0][1]) - 1) }
  for (let i = 0; i < marks.length; i++) {
    const section = priorText.slice(marks[i].index + marks[i][0].length, marks[i + 1]?.index)
    if (contains(section, quote)) return { page: Number(marks[i][1]) }
  }
  return null
}
