// Title, description and indexing for every URL; used by the server's HTML and by client navigation.
export type PageMeta = { title: string; description: string; index: boolean }

const DESCRIPTION =
  'A PDF reader with webcam eye tracking that notices when you stall or drift, then offers a short spoken ' +
  'check-in or the meaning of a word. Your PDF and camera video stay on your device.'

const PUBLIC: Record<string, Omit<PageMeta, 'index'>> = {
  '/': { title: 'PeepPage · A PDF reader that notices when you drift', description: DESCRIPTION },
  '/faq': {
    title: 'Questions and answers · PeepPage',
    description:
      'What PeepPage does with your camera, your PDF and your voice, how eye tracking calibration works, ' +
      'and what happens with scanned PDFs.',
  },
  '/stories': {
    title: 'Reader stories · PeepPage',
    description: 'Stories from PeepPage readers, in their own words, published with their consent.',
  },
  '/privacy': {
    title: 'Privacy policy · PeepPage',
    description: 'What PeepPage keeps, what stays on your device and what is sent for AI help.',
  },
  '/signup': {
    title: 'Create your account · PeepPage',
    description: 'Create a PeepPage account and read your first PDF with a page that notices.',
  },
}

const PRIVATE_TITLES: Record<string, string> = {
  '/signin': 'Sign in',
  '/library': 'My library',
  '/profile': 'Profile',
}

export function metaFor(path: string): PageMeta {
  const page = PUBLIC[path]
  if (page) return { ...page, index: true }
  const title = PRIVATE_TITLES[path] ?? (path.startsWith('/read/') ? 'Reading' : 'Page not found')
  return { title: `${title} · PeepPage`, description: DESCRIPTION, index: false }
}

export const SITEMAP_PATHS = Object.keys(PUBLIC)
