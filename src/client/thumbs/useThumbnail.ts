import { useEffect, useState } from 'react'
import { getFile } from '../reader/storage/books.ts'

// Drawn once per visit and held in memory only, so nothing extra is left to delete with the book.
const cache = new Map<string, Promise<string | undefined>>()

async function draw(key: string) {
  const file = await getFile(key)
  if (!file) return undefined
  const { renderThumb } = await import('./renderThumb.ts') // pdf.js only when a cover is needed
  return renderThumb(file)
}

export function useThumbnail(key: string | null) {
  const [image, setImage] = useState<{ key: string; url: string | undefined }>()

  useEffect(() => {
    if (!key) return
    const pending = cache.get(key) ?? draw(key).catch(() => undefined)
    cache.set(key, pending)
    void pending.then((url) => setImage({ key, url }))
  }, [key])

  return image && image.key === key ? image.url : undefined
}
