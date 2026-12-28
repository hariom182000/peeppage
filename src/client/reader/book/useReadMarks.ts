// Which pages this browser has counted as read, kept up to date while the book is open.
import { useEffect, useState } from 'react'
import { recall } from '../../pageStore.ts'
import { READ } from '../../roomSlots.ts'

export function useReadMarks(docId: string) {
  const [, setChanges] = useState(0)
  useEffect(() => {
    const changed = () => setChanges((n) => n + 1)
    addEventListener(READ, changed)
    return () => removeEventListener(READ, changed)
  }, [])
  return (page: number) => recall<boolean>('finished', `${docId}:${page}`) === true
}
