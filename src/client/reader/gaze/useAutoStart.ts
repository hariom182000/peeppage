import { useEffect } from 'react'
import { hasDeclined } from './memory.ts'

/** Starts the camera on entering the reading room, once the reader has agreed to it. */
export function useAutoStart(turnOn: () => Promise<void>, agreed: boolean) {
  useEffect(() => {
    if (!agreed || hasDeclined()) return
    // Deferred so StrictMode's mount-unmount-mount doesn't start and immediately abort the camera.
    const timer = setTimeout(() => void turnOn())
    return () => clearTimeout(timer)
    // turnOn only touches refs and state setters, so the first one is enough.
  }, [agreed])
}
