import { useEffect, useState } from 'react'
import { MESSAGES } from './messages.ts'
import { speak, takeVoiceTurn } from './voice.ts'

/** Calls out, at once and without any server, when the reader is not looking; stays until answered. */
export function useCallOut(reason: string | null, muted: boolean, onCall: () => void) {
  const [called, setCalled] = useState<string | null>(null)

  useEffect(() => {
    if (reason) setCalled(reason)
  }, [reason])

  useEffect(() => {
    if (!called) return
    onCall()
    const line = MESSAGES[called]?.say
    if (line && !muted && takeVoiceTurn(called)) speak(line)
  }, [called, muted, onCall])

  return { called, answer: () => setCalled(null) }
}
