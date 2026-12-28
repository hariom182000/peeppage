// Calls to /api/auth/*. Failures carry a message fit to show the user.
import type { Credentials, Profile, User } from '../../shared/types.ts'

export type AuthMode = 'login' | 'signup'

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/auth/${path}`, init).catch(() => {
    throw new Error('Cannot reach the server. Check your connection and try again.')
  })
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  if (!res.ok || !body) throw new Error(body?.error ?? 'Something went wrong. Please try again.')
  return body
}

export async function fetchSessionUser(): Promise<User | null> {
  const res = await fetch('/api/auth/me')
  if (res.status === 401) return null
  if (!res.ok) throw new Error()
  return ((await res.json()) as { user: User }).user
}

export async function authenticate(mode: AuthMode, details: Credentials & Partial<Profile> & { agreed?: boolean }) {
  const { user } = await call<{ user: User }>(mode, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(details),
  })
  return user
}

export const endSession = () => call('logout', { method: 'POST' })
