// Fetches a sample and puts its meanings in the page cache, so reading it asks the AI for nothing.
import { remember } from '../pageStore.ts'
import type { Sample } from './samples.ts'

type Notes = { docId: string; pages: { words: { term: string; meaning: string }[]; hard: number[] }[] }

const get = async (path: string) => {
  const reply = await fetch(path)
  if (!reply.ok) throw new Error(`no ${path}`)
  return reply
}

export async function loadSample({ slug, title, part }: Sample): Promise<File> {
  const [pdf, notes] = await Promise.all([
    get(`/samples/${slug}.pdf`).then((r) => r.blob()),
    get(`/samples/${slug}.json`).then((r) => r.json() as Promise<Notes>),
  ])
  notes.pages.forEach(({ words, hard }, i) => {
    const key = `${notes.docId}:${i + 1}`
    remember('meanings', key, words)
    remember('hard', key, hard)
  })
  return new File([pdf], `${title} · ${part}.pdf`, { type: 'application/pdf' })
}
