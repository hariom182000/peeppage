import { useCallback, useEffect, useRef } from 'react'
import type { ReaderSnapshot } from '../contract.ts'

type Publish = (snapshot: ReaderSnapshot | null) => void

/** Holds snapshots back while `muted`, so nothing interrupts camera setup. */
export function usePublisher(publish: Publish, muted: boolean): Publish {
  const mutedRef = useRef(muted)
  useEffect(() => {
    mutedRef.current = muted
    if (muted) publish(null)
  }, [muted, publish])
  return useCallback((snapshot) => publish(mutedRef.current ? null : snapshot), [publish])
}
