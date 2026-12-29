import { useEffect, useState, useSyncExternalStore } from 'react'
import type { ReaderSnapshot } from '../contract.ts'
import { onPageNear, onWriting } from '../roomSlots.ts'
import { createController } from './controller.ts'
import { TIMING } from './schedule.ts'

export function useCompanion(snapshot: ReaderSnapshot | null) {
  const [controller] = useState(createController)
  const state = useSyncExternalStore(controller.subscribe, controller.getState)

  useEffect(() => {
    const timer = setInterval(controller.tick, TIMING.tickMs)
    addEventListener('pagehide', controller.saveHistory)
    const stopHearing = onPageNear(controller.notePage)
    const stopWriting = onWriting(controller.setWriting)
    return () => {
      stopHearing()
      stopWriting()
      removeEventListener('pagehide', controller.saveHistory)
      clearInterval(timer)
      controller.dispose()
    }
  }, [controller])

  useEffect(() => controller.setSnapshot(snapshot), [controller, snapshot])

  return { controller, state }
}
