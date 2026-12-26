// A very small history router: the path is the state. The server renders with ServerPath instead.
import { createContext, useContext, useSyncExternalStore } from 'react'

// Only the server provides this; the browser hydrates from its own address bar.
export const ServerPath = createContext<string | undefined>(undefined)

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    removeEventListener('popstate', listener)
  }
}

export function usePath() {
  const serverPath = useContext(ServerPath)
  return useSyncExternalStore(subscribe, () => location.pathname, () => serverPath ?? location.pathname)
}

export function navigate(to: string, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', to)
  if (!to.includes('#')) scrollTo(0, 0)
  listeners.forEach((listener) => listener())
}
