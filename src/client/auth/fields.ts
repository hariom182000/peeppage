// The sign-up fields and the same rules the server enforces, worded for the reader.
export type FieldName = 'name' | 'email' | 'phone' | 'age' | 'password'
export type Values = Record<FieldName, string>

export const EMPTY: Values = { name: '', email: '', phone: '', age: '', password: '' }

export const cleanPhone = (phone: string) => phone.replace(/[\s()-]/g, '')

const rules: Record<FieldName, (value: string) => string> = {
  name: (v) => (v.trim() ? '' : 'Tell us what to call you.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.'),
  phone: (v) => (/^\+?\d{7,15}$/.test(cleanPhone(v)) ? '' : 'Use 7 to 15 digits, with an optional +.'),
  age: (v) => {
    const age = Number(v)
    return Number.isInteger(age) && age >= 13 && age <= 120 ? '' : 'You need to be 13 or older.'
  },
  password: (v) => (v.length >= 8 ? '' : 'Use at least 8 characters.'),
}

export const problem = (field: FieldName, value: string) => rules[field](value)

export const allValid = (values: Values) =>
  (Object.keys(rules) as FieldName[]).every((field) => !problem(field, values[field]))
