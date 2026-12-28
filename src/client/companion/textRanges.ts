// Finds a phrase in a page's text layer, so it can be underlined or marked where it is printed.

/** The range covering a phrase, or null. Spacing and case are ignored; a whole word is required at each end. */
export function findRange(page: Element, phrase: string): Range | null {
  let text = ''
  const at: [Text, number][] = []
  const add = (char: string, node: Text, offset: number) => {
    if (char === ' ' && (!text || text.endsWith(' '))) return
    text += char
    at.push([node, offset])
  }
  for (const span of page.querySelectorAll('.textLayer span')) {
    const node = span.firstChild
    if (!(node instanceof Text)) continue
    for (let i = 0; i < node.length; i++) add(/\s/.test(node.data[i]!) ? ' ' : node.data[i]!.toLowerCase()[0]!, node, i)
    add(' ', node, node.length)
  }
  const want = phrase.toLowerCase().replace(/\s+/g, ' ').trim()
  const isLetter = (c: string | undefined) => /\p{L}|\p{N}/u.test(c ?? '')
  for (let start = text.indexOf(want); want && start >= 0; start = text.indexOf(want, start + 1)) {
    if (isLetter(text[start - 1]) || isLetter(text[start + want.length])) continue
    const range = document.createRange()
    const [first, last] = [at[start]!, at[start + want.length - 1]!]
    range.setStart(first[0], first[1])
    range.setEnd(last[0], last[1] + 1)
    return range
  }
  return null
}
