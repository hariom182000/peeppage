import { useEffect, useState } from 'react'
import { MESSAGES } from './messages.ts'
import { silence, speak, takeVoiceTurn } from './voice.ts'

/** Calls out, at once and without any server, when the reader is not looking; withdraws once they are back. */
export function useCallOut(reason: string | null, back: boolean, muted: boolean, onCall: () => void) {
  const [called, setCalled] = useState<string | null>(null)

  useEffect(() => {
    if (reason) setCalled(reason)
  }, [reason])

  // A moment's grace, so it doesn't flicker on a blink.
  useEffect(() => {
    if (!called || !back) return
    const timer = setTimeout(() => {
      silence()
      setCalled(null)
    }, 1_200)
    return () => clearTimeout(timer)
  }, [called, back])

  useEffect(() => {
    if (!called) return
    onCall()
    const line = MESSAGES[called]?.say
    if (line && !muted && takeVoiceTurn(called)) speak(line)
  }, [called, muted, onCall])

  return { called, answer: () => setCalled(null) }
}
