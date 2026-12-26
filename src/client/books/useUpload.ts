import { navigate } from '../router/path.ts'
import type { Library } from './useLibrary.ts'

export const openBook = (docId: string) => navigate(`/read/${docId}`)

/** A successful upload goes straight to reading. */
export function useUpload({ addFiles }: Library, owner: string) {
  return async (files: File[]) => {
    const key = await addFiles(files)
    if (key) openBook(key.slice(owner.length + 1))
  }
}
