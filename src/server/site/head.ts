import { FAQS } from '../../shared/faq.ts'
import type { PageMeta } from '../../shared/pages.ts'

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** JSON safe to place inside a <script> element. */
export const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

const faqData = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
})

/** Tags appended to <head>; the title is set separately. */
export function headTags({ title, description, index }: PageMeta, origin: string, path: string) {
  const meta = (key: 'name' | 'property', name: string, content: string) =>
    `<meta ${key}="${name}" content="${escapeAttribute(content)}" />`
  const tags = [meta('name', 'description', description)]
  if (!index) return [...tags, meta('name', 'robots', 'noindex')].join('')
  const url = origin + path
  tags.push(
    `<link rel="canonical" href="${escapeAttribute(url)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'PeepPage'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', `${origin}/og.png`),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'PeepPage: a page that notices you reading it'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', `${origin}/og.png`),
  )
  if (path === '/faq') tags.push(`<script type="application/ld+json">${scriptJson(faqData())}</script>`)
  return tags.join('')
}
