import { type FormEvent, useState } from 'react'
import type { User } from '../../shared/types.ts'
import { navigate } from '../router/path.ts'
import { type AuthMode, authenticate } from './authApi.ts'
import { allValid, cleanPhone, EMPTY, type FieldName, problem, type Values } from './fields.ts'

export function useAuthForm(mode: AuthMode, onSignedIn: (user: User) => void) {
  const [values, setValues] = useState<Values>(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})
  const [remember, setRemember] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const signup = mode === 'signup'

  const field = (name: FieldName) => ({
    name,
    value: values[name],
    // Only nag about a field after the reader has left it.
    problem: signup && touched[name] ? problem(name, values[name]) : '',
    onChange: (value: string) => setValues((current) => ({ ...current, [name]: value })),
    onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
  })

  function switchMode() {
    navigate((signup ? '/signin' : '/signup') + location.search)
    setTouched({})
    setError('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (signup && !allValid(values)) {
      return setTouched({ name: true, email: true, phone: true, age: true, password: true })
    }
    if (signup && !agreed) return setError('Please accept the privacy policy.')
    setBusy(true)
    setError('')
    const { email, password, name, phone, age } = values
    const profile = signup ? { name: name.trim(), phone: cleanPhone(phone), age: Number(age), agreed } : {}
    try {
      onSignedIn(await authenticate(mode, { email, password, remember, ...profile }))
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return { signup, agreed, setAgreed, field, remember, setRemember, busy, error, switchMode, submit }
}

export type AuthForm = ReturnType<typeof useAuthForm>
