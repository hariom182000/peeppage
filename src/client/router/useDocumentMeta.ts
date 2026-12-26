import { useEffect } from 'react'
import { metaFor } from '../../shared/pages.ts'

function tag(selector: string, create: () => HTMLElement) {
  return document.head.querySelector<HTMLElement>(selector) ?? document.head.appendChild(create())
}

const meta = (name: string) => () => Object.assign(document.createElement('meta'), { name })

/** Keeps title, description, canonical and robots right as the reader moves without reloading. */
export function useDocumentMeta(path: string, signedIn: boolean) {
  useEffect(() => {
    const { title, description, index } = metaFor(path)
    // "/" is the marketing page to visitors and the reader's own home once signed in.
    document.title = signedIn && path === '/' ? 'Home · PeepPage' : title
    tag('meta[name="description"]', meta('description')).setAttribute('content', description)
    if (index) {
      document.head.querySelector('meta[name="robots"]')?.remove()
      const canonical = () => Object.assign(document.createElement('link'), { rel: 'canonical' })
      tag('link[rel="canonical"]', canonical).setAttribute('href', location.origin + path)
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove()
      tag('meta[name="robots"]', meta('robots')).setAttribute('content', 'noindex')
    }
  }, [path, signedIn])
}
