// A minimal observable value, shaped for useSyncExternalStore.
export function createStore<T extends object>(initial: T) {
  let state = initial
  const listeners = new Set<() => void>()

  return {
    get: () => state,
    set(patch: Partial<T>) {
      state = { ...state, ...patch }
      listeners.forEach((listener) => listener())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

export type Store<T extends object> = ReturnType<typeof createStore<T>>
