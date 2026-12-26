// Public-domain works. The covers are drawn here, so no publisher's artwork is used.
export const CLASSICS = [
  { title: 'Meditations', author: 'Marcus Aurelius', tone: 'clay', art: 'column', gutenberg: 2680 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', tone: 'gold', art: 'rose', gutenberg: 1342 },
  { title: 'Frankenstein', author: 'Mary Shelley', tone: 'night', art: 'bolt', gutenberg: 84 },
  { title: 'Walden', author: 'Henry David Thoreau', tone: 'moss', art: 'pines', gutenberg: 205 },
  { title: 'The Art of War', author: 'Sun Tzu', tone: 'clay', art: 'peak', gutenberg: 132 },
] as const

// Gutenberg has no PDFs, so link to the full web version, which the browser can save as one.
export const webCopy = (id: number) => `https://www.gutenberg.org/cache/epub/${id}/pg${id}-images.html`
