// A card that was opened on purpose also closes by clicking anywhere else.
import { useEffect, useEffectEvent } from 'react'

export function useClickOutside(inside: string, onOutside: (() => void) | null) {
  const close = useEffectEvent((event: PointerEvent) => {
    if (!(event.target as Element).closest(inside)) onOutside?.()
  })
  useEffect(() => {
    const onPress = (e: PointerEvent) => close(e)
    document.addEventListener('pointerdown', onPress, true)
    return () => document.removeEventListener('pointerdown', onPress, true)
  }, [])
}
