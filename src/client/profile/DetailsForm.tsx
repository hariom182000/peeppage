import { type FormEvent, useState } from 'react'
import type { Account } from '../../shared/types.ts'
import { cleanPhone, type FieldName, problem } from '../auth/fields.ts'
import { updateProfile } from './accountApi.ts'

const INPUTS = [
  { field: 'name', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 80 },
  { field: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', maxLength: 24 },
  { field: 'age', label: 'Age', type: 'number', autoComplete: 'off', maxLength: 3 },
] as const

export function DetailsForm({ account }: { account: Account }) {
  const { profile, email } = account
  const [values, setValues] = useState({
    name: profile?.name ?? '',
    phone: profile?.phone ?? '',
    age: profile ? String(profile.age) : '',
  })
  const [status, setStatus] = useState({ text: '', failed: false })
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent) {
    event.preventDefault()
    const bad = INPUTS.map(({ field }) => problem(field as FieldName, values[field])).find(Boolean)
    if (bad) return setStatus({ text: bad, failed: true })
    setBusy(true)
    try {
      await updateProfile({ name: values.name.trim(), phone: cleanPhone(values.phone), age: Number(values.age) })
      setStatus({ text: 'Saved.', failed: false })
    } catch (e) {
      setStatus({ text: (e as Error).message, failed: true })
    }
    setBusy(false)
  }

  return (
    <form className="note-card details" onSubmit={save} noValidate>
      <h2>Your details</h2>
      <label className="field">
        <span>Email</span>
        <input value={email} readOnly />
        <small>Your sign-in address cannot be changed.</small>
      </label>
      {INPUTS.map(({ field, label, ...input }) => (
        <label className="field" key={field}>
          <span>{label}</span>
          <input
            {...input}
            value={values[field]}
            onChange={(e) => {
              setValues({ ...values, [field]: e.target.value })
              setStatus({ text: '', failed: false })
            }}
          />
        </label>
      ))}
      <div className="details-end">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        <span role="status" className={status.failed ? 'auth-error' : 'muted'}>{status.text}</span>
      </div>
    </form>
  )
}
