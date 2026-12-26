import { useEffect } from 'react'
import { hasDeclined } from './memory.ts'

/** Asks for the camera every time the reading room opens, unless the reader has turned it down. */
export function useAutoStart(turnOn: () => Promise<void>) {
  useEffect(() => {
    if (hasDeclined()) return
    // Deferred so StrictMode's mount-unmount-mount doesn't start and immediately abort the camera.
    const timer = setTimeout(() => void turnOn())
    return () => clearTimeout(timer)
    // turnOn only touches refs and state setters, so the first one is enough.
  }, [])
}
