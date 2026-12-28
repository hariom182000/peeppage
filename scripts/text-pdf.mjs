/** A plain, readable PDF of a titled run of paragraphs, set in the built-in Times. */
const WIDTH = 74 // characters on a line
const LEADING = 18
const GAP = 14 // extra space, which is how the reader tells paragraphs apart
const TOP = 720
const BOTTOM = 72

// The punctuation that sits outside Latin-1 in the font's WinAnsi encoding.
const WIN_ANSI = { '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, '…': 0x85, 'œ': 0x9c }

const escape = (text) => [...text].map((char) => {
  const code = WIN_ANSI[char] ?? char.codePointAt(0)
  if (code > 255) return char.normalize('NFKD').replace(/[^ -~]/g, '')
  return code > 126 || '()\\'.includes(char) ? `\\${code.toString(8).padStart(3, '0')}` : char
}).join('')

function wrap(paragraph) {
  const lines = ['']
  for (const word of paragraph.split(' ')) {
    const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word
    if (joined.length <= WIDTH) lines[lines.length - 1] = joined
    else lines.push(word)
  }
  return lines
}

function layOut(title, paragraphs) {
  const pages = [[`BT /F1 22 Tf 72 ${TOP} Td (${escape(title)}) Tj ET`]]
  let y = TOP - 2 * LEADING
  for (const paragraph of paragraphs) {
    for (const line of wrap(paragraph)) {
      if (y < BOTTOM) {
        pages.push([])
        y = TOP
      }
      pages.at(-1).push(`BT /F1 13 Tf 72 ${y} Td (${escape(line)}) Tj ET`)
      y -= LEADING
    }
    y -= GAP
  }
  return pages.map((lines) => lines.join('\n'))
}

export function textPdf(title, paragraphs) {
  const pages = layOut(title, paragraphs)
  // 1 catalog, 2 page list, 3 font, then a page and its content for each page.
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    `<</Type/Pages/Kids[${pages.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}]/Count ${pages.length}>>`,
    '<</Type/Font/Subtype/Type1/BaseFont/Times-Roman/Encoding/WinAnsiEncoding>>',
    ...pages.flatMap((text, i) => [
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 3 0 R>>>>/Contents ${5 + 2 * i} 0 R>>`,
      `<</Length ${text.length}>>stream\n${text}\nendstream`,
    ]),
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((body, i) => {
    const at = pdf.length
    pdf += `${i + 1} 0 obj${body}endobj\n`
    return `${String(at).padStart(10, '0')} 00000 n \n`
  })
  const xref = pdf.length
  const size = objects.length + 1
  return `${pdf}xref\n0 ${size}\n0000000000 65535 f \n${offsets.join('')}trailer<</Size ${size}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`
}
