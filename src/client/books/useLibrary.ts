import { forgetBook } from '../pageStore.ts'
import { useCallback, useEffect, useState } from 'react'
import type { BookProgress } from '../../shared/types.ts'
import { listLocal, removeLocal, type LocalBook } from '../reader/storage/books.ts'
import { deleteProgress, fetchLibrary } from '../reader/storage/sync.ts'
import { importPdf } from './importPdf.ts'
import { mergeShelf, type ShelfBook } from './merge.ts'

export function useLibrary(owner: string) {
  const [local, setLocal] = useState<LocalBook[]>([])
  const [remote, setRemote] = useState<BookProgress[]>([])
  const [message, setMessage] = useState('')
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(async () => {
    // Independent: slow or blocked local storage must not hide synced progress.
    await Promise.all([listLocal(owner).then(setLocal), fetchLibrary().then(setRemote)])
    setLoaded(true)
  }, [owner])

  useEffect(() => {
    void refresh()
  }, [refresh])

  /** Returns the key of the first book added. */
  const addFiles = useCallback(
    async (files: File[]): Promise<string | undefined> => {
      setMessage('')
      let first: string | undefined
      for (const file of files) {
        try {
          const book = await importPdf(owner, file)
          if (!book) setMessage(`${file.name} is not a PDF.`)
          else if (!book.persisted) {
            setMessage('Could not save to this device; the book will be gone after reload.')
          }
          first ??= book?.key
        } catch {
          setMessage(`Could not read ${file.name}.`)
        }
      }
      setLocal(await listLocal(owner))
      return first
    },
    [owner],
  )

  /** Removes the file from this device, the synced progress from the account, or both. */
  const remove = useCallback(
    async (book: ShelfBook, { file, progress }: Removal) => {
      setMessage('')
      try {
        // The server first: if it fails, nothing has been lost.
        if (progress) await deleteProgress(book.docId)
        if (file && book.key) {
          await removeLocal(book.key)
          forgetBook(book.docId)
        }
      } catch {
        setMessage(`Couldn't remove ${book.title}. Check your connection and try again.`)
      }
      await refresh()
    },
    [refresh],
  )

  return { books: mergeShelf(local, remote), loaded, message, addFiles, remove, refresh }
}

export type Removal = { file: boolean; progress: boolean }
export type Library = ReturnType<typeof useLibrary>
