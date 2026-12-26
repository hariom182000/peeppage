import type { FormEvent } from 'react'

export function PasswordForm({ wrong, onSubmit }: { wrong: boolean; onSubmit: (password: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(String(new FormData(event.currentTarget).get('password')))
  }
  return (
    <form className="reader-message" onSubmit={submit}>
      <label>
        {wrong ? 'Wrong password, try again: ' : 'This PDF is password protected: '}
        <input name="password" type="password" autoFocus required />
      </label>
      <button className="btn btn-primary">Open</button>
    </form>
  )
}
