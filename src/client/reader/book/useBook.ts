import { useEffect, useState } from 'react'
import { loadBook, openErrorMessage, type Loaded } from './loadBook.ts'

type PasswordPrompt = { wrong: boolean; submit: (password: string) => void }

export function useBook(bookKey: string) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [error, setError] = useState('')
  const [password, setPassword] = useState<PasswordPrompt | null>(null)

  useEffect(() => {
    const abort = new AbortController()
    loadBook(bookKey, abort.signal, (submit, wrong) => {
      const answer = (value: string) => {
        submit(value)
        setPassword(null)
      }
      setPassword({ wrong, submit: answer })
    }).then(
      (result) => {
        if (!abort.signal.aborted) setLoaded(result)
      },
      (failure: unknown) => {
        if (abort.signal.aborted) return
        setPassword(null)
        setError(openErrorMessage(failure))
      },
    )
    return () => abort.abort()
  }, [bookKey])

  return { loaded, error, password }
}
