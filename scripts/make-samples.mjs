// Builds the one-tap sample books from public-domain text: a small PDF each, plus the word meanings and
// paragraph ratings worked out once, so reading a sample costs no AI credits.
// Usage: node scripts/make-samples.mjs <folder holding pg<id>.txt downloads>
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { rate } from '../src/server/ai/difficulty.ts'
import { pageNotes } from '../src/server/ai/notes.ts'
import { extractBlocks } from '../src/client/reader/pdf/pageBlocks.ts'
import { textPdf } from './text-pdf.mjs'

const SOURCES = [
  { slug: 'meditations', id: 2680, title: 'Meditations, Book 2', from: /^THE SECOND BOOK$/, to: /^THE THIRD BOOK$/ },
  { slug: 'walden', id: 205, title: 'Walden: Reading', from: /^Reading$/, to: /^Sounds$/ },
  { slug: 'natural-selection', id: 1228, title: 'Natural Selection', from: /^How will the struggle/, to: /^_Sexual Selection_/ },
  { slug: 'frankenstein', id: 84, title: 'Frankenstein: The Creature Wakes', from: /^Chapter 5$/, to: /^Chapter 6$/ },
]
const MAX_WORDS = 2_200 // about ten minutes

const downloads = resolve(process.argv[2] ?? '.')
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const key = /^SARVAM_API_KEY=["']?([^"'\n]+)/m.exec(readFileSync('.dev.vars', 'utf8'))?.[1]

function excerpt({ id, from, to }) {
  const lines = readFileSync(`${downloads}/pg${id}.txt`, 'utf8').split('\n').map((line) => line.trimEnd())
  const start = lines.findIndex((line) => from.test(line))
  const end = lines.findIndex((line, i) => i > start && to.test(line))
  if (start < 0 || end < 0) throw new Error(`excerpt not found in pg${id}.txt`)
  // A heading used as the start is dropped; a sentence used as the start is kept.
  const body = lines.slice(from.source.endsWith('$') ? start + 1 : start, end)
  const paragraphs = body.join('\n').split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').replace(/_|\[\d+\]/g, '').replaceAll('--', '—').trim())
    .filter(Boolean)
  let words = 0
  return paragraphs.filter((p) => (words < MAX_WORDS ? (words += p.split(' ').length) : false))
}

const ask = (paragraphs) => pageNotes(key, { paragraphs }).catch(() => ({ words: [], questions: [], recall: '' }))

/** Every page of these books has words worth explaining. The model sometimes answers a whole page with
 * none, so such a page is asked again a paragraph at a time. */
async function notesFor(paragraphs) {
  const whole = await ask(paragraphs)
  if (whole.words.length) return whole
  const found = []
  for (const paragraph of paragraphs) found.push(...(await ask([paragraph])).words)
  return { ...whole, words: [...new Map(found.map((w) => [w.term.toLowerCase(), w])).values()].slice(0, 8) }
}

async function pageTexts(pdf) {
  const doc = await getDocument({ data: new Uint8Array(Buffer.from(pdf)), verbosity: 0 }).promise
  const pages = []
  // The same paragraph split and limits the reader sends, so the ratings line up.
  for (let n = 1; n <= doc.numPages; n++) {
    pages.push((await extractBlocks(doc, n)).slice(0, 20).map((b) => b.text.slice(0, 600)))
  }
  return pages
}

const ids = {}
for (const source of SOURCES) {
  const pdf = textPdf(source.title, excerpt(source))
  const docId = createHash('sha256').update(pdf).digest('hex')
  ids[source.slug] = docId
  writeFileSync(`public/samples/${source.slug}.pdf`, pdf)

  const notes = `public/samples/${source.slug}.json`
  if (existsSync(notes) && JSON.parse(readFileSync(notes, 'utf8')).docId === docId) continue
  if (!key) throw new Error('SARVAM_API_KEY is needed in .dev.vars to work out meanings')
  const pages = []
  for (const paragraphs of await pageTexts(pdf)) {
    const found = await notesFor(paragraphs)
    const words = found.words.filter((w) => !source.title.includes(w.term))
    pages.push({ ...found, words, hard: await rate(key, { paragraphs }) })
  }
  writeFileSync(notes, `${JSON.stringify({ docId, pages })}\n`)
}
writeFileSync('src/client/samples/ids.json', `${JSON.stringify(ids, null, 2)}\n`)
