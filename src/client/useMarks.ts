// Redraws whatever shows saved marks when they change.
import { useEffect, useState } from 'react'
import { CHANGED } from './markStore.ts'

export function useMarks() {
  const [, setChanges] = useState(0)
  useEffect(() => {
    const changed = () => setChanges((n) => n + 1)
    addEventListener(CHANGED, changed)
    return () => removeEventListener(CHANGED, changed)
  }, [])
}
