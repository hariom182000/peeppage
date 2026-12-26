import type { InputHTMLAttributes } from 'react'
import type { AuthForm } from './useAuthForm.ts'

type Props = ReturnType<AuthForm['field']> &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onBlur' | 'value' | 'name'> & {
    label: string
    hint?: string
  }

export function Field({ label, hint, problem, onChange, name, ...input }: Props) {
  const note = problem || hint
  const noteId = `${name}-note`
  return (
    <label className={`field field-${name}`}>
      <span>{label}</span>
      <input
        {...input}
        name={name}
        required
        aria-invalid={Boolean(problem)}
        aria-describedby={note ? noteId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {note && <small id={noteId} className={problem ? 'field-problem' : ''}>{note}</small>}
    </label>
  )
}
