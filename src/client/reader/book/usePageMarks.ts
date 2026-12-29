// What a page carries at its corner: read, or a heads-up that it is dense. Kept current while open.
import { useEffect, useState } from 'react'
import { pageKey, recall } from '../../pageStore.ts'
import { PAGE_MARKS } from '../../roomSlots.ts'

export function usePageMarks(docId: string) {
  const [, setChanges] = useState(0)
  useEffect(() => {
    const changed = () => setChanges((n) => n + 1)
    addEventListener(PAGE_MARKS, changed)
    return () => removeEventListener(PAGE_MARKS, changed)
  }, [])
  return (page: number) => {
    const key = pageKey(docId, page)
    return { read: recall<boolean>('finished', key) === true, minutes: recall<number>('dense', key) ?? 0 }
  }
}
