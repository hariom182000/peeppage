// Short public-domain reads that open with one tap, so a new reader can feel what PeepPage does.
// Their files are built by scripts/make-samples.mjs.
import ids from './ids.json'

export const SAMPLES = [
  { slug: 'meditations', title: 'Meditations', part: 'On facing each day', author: 'Marcus Aurelius', tone: 'clay', art: 'column' },
  { slug: 'walden', title: 'Walden', part: 'On reading well', author: 'Henry David Thoreau', tone: 'moss', art: 'pines' },
  { slug: 'natural-selection', title: 'Origin of Species', part: 'On natural selection', author: 'Charles Darwin', tone: 'gold', art: 'leaf' },
  { slug: 'frankenstein', title: 'Frankenstein', part: 'The creature awakens', author: 'Mary Shelley', tone: 'night', art: 'bolt' },
] as const

export type Sample = (typeof SAMPLES)[number]

export const readPath = (sample: Sample) => `/read/${ids[sample.slug]}`
export const sampleFor = (docId: string) => SAMPLES.find((s) => ids[s.slug] === docId)
