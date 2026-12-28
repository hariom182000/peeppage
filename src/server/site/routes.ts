// HTML for every app URL: public pages arrive fully rendered, private ones as a noindex shell.
import { Hono, type Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { metaFor, SITEMAP_PATHS } from '../../shared/pages.ts'
import type { Story } from '../../shared/types.ts'
import { ensureSchema } from '../db/schema.ts'
import type { AppEnv } from '../env.ts'
import { listApproved } from '../stories/repository.ts'
import { headTags, scriptJson } from './head.ts'
import { renderPublic } from './render.tsx'

const PRERENDERED = ['/', '/privacy', '/faq', '/stories', '/signin', '/signup']

async function approvedStories(db: Env['DB']): Promise<Story[] | undefined> {
  try {
    await ensureSchema(db)
    return await listApproved(db)
  } catch {
    return undefined // the browser asks again
  }
}

export async function page(c: Context<AppEnv>, status: 200 | 404 = 200) {
  const { origin, pathname } = new URL(c.req.url)
  const meta = metaFor(pathname)
  const shell = await c.env.ASSETS.fetch(new URL('/', origin))
  // A signed-in reader's "/" is their own home, so don't paint the marketing page first.
  const known = status === 404 || PRERENDERED.includes(pathname)
  const render = known && !(pathname === '/' && getCookie(c, 'session'))
  const showsStories = pathname === '/' || pathname === '/stories'
  const stories = render && showsStories ? await approvedStories(c.env.DB) : undefined

  let rewriter = new HTMLRewriter()
    .on('title', { element: (el) => void el.setInnerContent(meta.title) })
    .on('head', { element: (el) => void el.append(headTags(meta, origin, pathname), { html: true }) })
  if (render) {
    const data = stories
      ? `<script type="application/json" id="initial-stories">${scriptJson(stories)}</script>`
      : ''
    rewriter = rewriter
      .on('#root', { element: (el) => void el.setInnerContent(renderPublic(pathname, stories), { html: true }) })
      .on('body', { element: (el) => void el.append(data, { html: true }) })
  }

  const headers = new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' })
  headers.set('vary', 'Cookie')
  if (!meta.index) headers.set('x-robots-tag', 'noindex')
  return rewriter.transform(new Response(shell.body, { status, headers }))
}

export const site = new Hono<AppEnv>()

site.get('/robots.txt', (c) => {
  const { origin } = new URL(c.req.url)
  return c.text(`User-agent: *\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`)
})

site.get('/sitemap.xml', (c) => {
  const { origin } = new URL(c.req.url)
  const urls = SITEMAP_PATHS.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
  return c.body(xml, 200, { 'content-type': 'application/xml' })
})

for (const path of [...PRERENDERED, '/library', '/profile', '/read/:id']) site.get(path, (c) => page(c))
for (const path of ['/privacy', '/faq', '/stories', '/signin', '/signup', '/library', '/profile']) {
  site.get(`${path}/`, (c) => c.redirect(path, 301))
}
