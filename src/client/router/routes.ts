const PRIVATE = /^\/(library|profile|read\/[0-9a-f]{64})$/

export const isPrivate = (path: string) => PRIVATE.test(path)

export const readingId = (path: string) => /^\/read\/([0-9a-f]{64})$/.exec(path)?.[1]

export const signInFor = (path: string) => `/signin?next=${encodeURIComponent(path)}`

/** Where to go after signing in. Only paths this app knows, so a crafted link cannot send anyone away. */
export function nextPath(search: string) {
  const next = new URLSearchParams(search).get('next') ?? '/'
  return isPrivate(next) || next === '/stories' ? next : '/'
}
