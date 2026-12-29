// Stands in for the backend in the front-end preview. Everything stays in this browser.
import type { BookProgress, Mark, User } from '../../shared/types.ts'

export const GUEST: User = { id: 'guest', email: 'Demo guest' }

export const enterDemo = () => localStorage.setItem('demo-guest', String(Date.now()))

const books = (): Record<string, BookProgress> => JSON.parse(localStorage.getItem('demo-books') ?? '{}')
const save = (all: Record<string, BookProgress>) => localStorage.setItem('demo-books', JSON.stringify(all))

const reply = (body: unknown, status = 200) => Response.json(body, { status })
const unavailable = () => reply({ error: 'Not available in this preview yet.' }, 503)

function book(method: string, docId: string, body: string) {
  const all = books()
  if (method === 'PUT') all[docId] = { ...JSON.parse(body), docId, updatedAt: Date.now() }
  if (method === 'DELETE') delete all[docId]
  if (method !== 'GET') save(all)
  if (method === 'DELETE') return reply({ ok: true })
  return all[docId] ? reply({ book: all[docId] }) : reply({ error: 'not found' }, 404)
}

type SavedMark = Mark & { id: number; docId: string }

function marks(method: string, docId: string, id: number, body: string) {
  let all: SavedMark[] = JSON.parse(localStorage.getItem('demo-marks') ?? '[]')
  if (method === 'GET') return reply({ marks: all.filter((m) => m.docId === docId) })
  const added = Date.now()
  if (method === 'POST') all.push({ ...JSON.parse(body), id: added, docId })
  if (method === 'PATCH') all = all.map((m) => (m.id === id ? { ...m, answer: JSON.parse(body).text } : m))
  if (method === 'DELETE') all = all.filter((m) => m.id !== id)
  localStorage.setItem('demo-marks', JSON.stringify(all))
  return reply(method === 'POST' ? { id: added } : { ok: true })
}

function answer(method: string, path: string, body: string) {
  const since = Number(localStorage.getItem('demo-guest'))
  if (path === '/api/auth/me') return since ? reply({ user: GUEST }) : reply({ error: 'signed out' }, 401)
  if (path === '/api/auth/logout') {
    localStorage.removeItem('demo-guest')
    return reply({ ok: true })
  }
  if (path === '/api/books') return reply({ books: Object.values(books()) })
  const mark = /^\/api\/books\/([^/]+)\/marks(?:\/(\d+))?$/.exec(path)
  if (mark) return marks(method, decodeURIComponent(mark[1]!), Number(mark[2]), body)
  if (path.startsWith('/api/books/')) return book(method, decodeURIComponent(path.slice('/api/books/'.length)), body)
  if (path === '/api/account/consent') {
    if (method === 'PUT') localStorage.setItem('demo-consent', JSON.stringify({ ...JSON.parse(body), asked: true }))
    return reply(JSON.parse(localStorage.getItem('demo-consent') ?? '{"asked":false,"camera":false,"history":false}'))
  }
  if (path.startsWith('/api/history/')) {
    return reply({ recording: false, msPerWord: 0, ignored: { still: false, help: false } })
  }
  if (method === 'GET' && path.startsWith('/api/stories')) return reply({ stories: [] })
  if (method === 'GET' && path === '/api/account') {
    return reply({ email: GUEST.email, memberSince: since, language: '', profile: null })
  }
  return unavailable()
}

const realFetch = window.fetch.bind(window)

window.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input, location.origin)
  if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return realFetch(input, init)
  return answer(init?.method ?? 'GET', url.pathname, String(init?.body ?? ''))
}
