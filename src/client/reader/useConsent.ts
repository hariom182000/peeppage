import { useEffect, useState } from 'react'
import type { Consent } from '../../shared/types.ts'
import { fetchConsent, saveConsent } from '../profile/consentApi.ts'

const NOT_ASKED: Consent = { asked: false, camera: false, history: false }

/** What the reader agreed to; undefined while loading. Unknown counts as not yet asked. */
export function useConsent() {
  const [consent, setConsent] = useState<Consent>()
  useEffect(() => {
    fetchConsent().then(setConsent, () => setConsent(NOT_ASKED))
  }, [])

  function agree(camera: boolean, history: boolean) {
    setConsent({ asked: true, camera, history })
    void saveConsent(camera, history).catch(() => {}) // not saved: they are simply asked again
  }

  return { consent, agree }
}
