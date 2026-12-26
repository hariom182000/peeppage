import type { AuthForm } from './useAuthForm.ts'

type Props = { form: AuthForm; action: string; question: string; switchLabel: string }

/** Remember-me, server error, submit and the link to the other screen. */
export function FormEnd({ form, action, question, switchLabel }: Props) {
  return (
    <>
      <label className="auth-check">
        <input type="checkbox" checked={form.remember} onChange={(e) => form.setRemember(e.target.checked)} />
        Keep me signed in
      </label>
      {form.error && <p className="auth-error" role="alert">{form.error}</p>}
      <button className="btn btn-primary btn-large" type="submit" disabled={form.busy}>
        {form.busy ? 'One moment…' : action}
      </button>
      <p className="auth-alt">
        {question}{' '}
        <button className="text-btn" type="button" disabled={form.busy} onClick={form.switchMode}>
          {switchLabel}
        </button>
      </p>
    </>
  )
}
