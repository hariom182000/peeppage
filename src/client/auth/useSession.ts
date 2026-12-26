import { useCallback, useEffect, useState } from 'react'
import type { User } from '../../shared/types.ts'
import { navigate } from '../router/path.ts'
import { forgetEyeSession } from '../reader/gaze/memory.ts'
import { endSession, fetchSessionUser } from './authApi.ts'

type Session = { status: 'loading' } | { status: 'error' } | { status: 'ready'; user: User | null }

export function useSession() {
  const [session, setSession] = useState<Session>({ status: 'loading' })
  const [logoutError, setLogoutError] = useState('')
  const setUser = (user: User | null) => setSession({ status: 'ready', user })

  const load = useCallback(async () => {
    setSession({ status: 'loading' })
    try {
      setSession({ status: 'ready', user: await fetchSessionUser() })
    } catch {
      setSession({ status: 'error' })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Home first: clearing the user while on a private page would look like a session expiry.
  const clear = () => {
    forgetEyeSession()
    navigate('/', { replace: true })
    setUser(null)
  }

  // Stay signed in on screen unless the server confirms the session is gone.
  const logout = async () => {
    setLogoutError('')
    try {
      await endSession()
      clear()
    } catch (error) {
      setLogoutError(`Log out failed. ${(error as Error).message}`)
    }
  }

  return {
    session,
    logoutError,
    reload: () => void load(),
    logout: () => void logout(),
    signIn: setUser,
    clear,
  }
}
