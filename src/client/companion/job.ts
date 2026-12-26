// At most one request of a kind is current. A response is used only if its job is not stale.
export type Job = { signal: AbortSignal; isStale(): boolean; finish(): void }

export function createJobSlot() {
  let current: AbortController | null = null

  function cancel() {
    current?.abort()
    current = null
  }

  return {
    cancel,
    isBusy: () => current !== null,
    start(): Job {
      cancel()
      const controller = (current = new AbortController())
      return {
        signal: controller.signal,
        isStale: () => current !== controller,
        finish: () => void (current = null),
      }
    },
  }
}
