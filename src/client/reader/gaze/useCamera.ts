import { useEffect, useRef, useState } from 'react'
import { startGaze, type Gaze } from './gaze.ts'
import { isCalibrated, setDeclined } from './memory.ts'

// resuming: restarting with a calibration we already have, so nothing covers the page
type Status = 'off' | 'starting' | 'resuming' | 'calibrating' | 'on'

function failureMessage(error: unknown) {
  const reason = !(error instanceof Error) ? 'The camera could not start'
    : error.name === 'NotAllowedError' ? 'Camera access was denied'
    : error.message
  return `${reason}. Following your scroll instead.`
}

/** Owns the camera: it runs only while the reading room is open in a visible tab. */
export function useCamera() {
  const [status, setStatus] = useState<Status>('off')
  const [message, setMessage] = useState('')
  const gaze = useRef<Gaze | null>(null)
  const starting = useRef<AbortController | null>(null)

  function release() {
    starting.current?.abort()
    starting.current = null
    gaze.current?.stop()
    gaze.current = null
  }
  useEffect(() => {
    let paused = false
    const onVisibility = () => {
      if (document.hidden && starting.current) {
        paused = true
        release()
        setStatus('off')
      } else if (!document.hidden && paused) {
        paused = false
        void turnOn()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      release()
    }
    // Both handlers only touch refs and state setters, so the first ones are enough.
  }, [])

  async function turnOn() {
    const controller = new AbortController()
    starting.current = controller
    setDeclined(false)
    setStatus(isCalibrated() ? 'resuming' : 'starting')
    setMessage('')
    try {
      const started = await startGaze(controller.signal)
      if (controller.signal.aborted) return started.stop()
      gaze.current = started
      setStatus(isCalibrated() ? 'on' : 'calibrating')
    } catch (error) {
      if (controller.signal.aborted) return
      starting.current = null
      setStatus('off')
      setMessage(failureMessage(error))
    }
  }

  function turnOff() {
    setDeclined(true)
    release()
    setStatus('off')
  }

  function recalibrate() {
    gaze.current?.setCalibrating(true)
    setStatus('calibrating')
  }

  function finishCalibration() {
    gaze.current?.setCalibrating(false)
    setStatus('on')
  }

  return { status, message, gaze, turnOn, turnOff, recalibrate, finishCalibration }
}

export type Camera = ReturnType<typeof useCamera>
