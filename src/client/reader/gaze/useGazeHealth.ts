import { useEffect, useState } from 'react'
import { CLICKS, clickError, clicksMiss, GLANCES, isOffscreen, mostlyOffscreen } from './health.ts'
import type { Camera } from './useCamera.ts'

/** Watches quietly while tracking is on: can we see the reader, and does the calibration still fit? */
export function useGazeHealth({ status, gaze }: Camera) {
  const [seen, setSeen] = useState(true)
  const [drifted, setDrifted] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (status !== 'on') return
    const glances: boolean[] = []
    const errors: number[] = []
    // The first seconds after (re)starting show whether predictions land on the screen at all.
    const timer = setInterval(() => {
      const point = gaze.current?.latest()
      setSeen(Boolean(point))
      if (!point || glances.length >= GLANCES) return
      glances.push(isOffscreen(point))
      if (mostlyOffscreen(glances)) setDrifted(true)
    }, 1000)
    const onClick = (event: PointerEvent) => {
      const point = gaze.current?.latest()
      if (!point) return
      errors.push(clickError(point, event.clientX, event.clientY))
      if (errors.length > CLICKS) errors.shift()
      if (clicksMiss(errors)) setDrifted(true)
    }
    addEventListener('pointerdown', onClick, true)
    return () => {
      clearInterval(timer)
      removeEventListener('pointerdown', onClick, true)
      setSeen(true)
      setDrifted(false)
      setDismissed(false)
    }
  }, [status, gaze])

  // `asking`: the offer to fix it is open. Waved away, the eye stays red and can be asked again.
  return { seen, drifted, asking: drifted && !dismissed, toggle: () => setDismissed((was) => !was) }
}

export type GazeHealth = ReturnType<typeof useGazeHealth>
