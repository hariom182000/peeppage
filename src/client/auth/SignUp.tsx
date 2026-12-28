import { Field } from './Field.tsx'
import { FormEnd } from './FormEnd.tsx'
import { SignUpStory } from './SignUpStory.tsx'
import type { AuthForm } from './useAuthForm.ts'

/** New readers: what happens next on one side, a fuller form on the other. */
export function SignUp({ form }: { form: AuthForm }) {
  return (
    <main className="signup">
      <SignUpStory />
      <form className="signup-form" onSubmit={form.submit} noValidate>
        <p className="eyebrow">Create your account</p>
        <h1>Tell us who's reading.</h1>
        <div className="signup-grid">
          <Field {...form.field('name')} label="Full name" autoComplete="name" maxLength={80} />
          <Field {...form.field('age')} label="Age" type="number" inputMode="numeric" min={18} max={120} />
          <Field {...form.field('email')} label="Email" type="email" autoComplete="email" maxLength={254} />
          <Field {...form.field('phone')} label="Phone number" type="tel" autoComplete="tel" maxLength={24} />
          <Field
            {...form.field('password')}
            label="Password"
            type="password"
            autoComplete="new-password"
            maxLength={128}
            hint="At least 8 characters."
          />
        </div>
        <p className="signup-why">
          <strong>Why we ask:</strong> your name is how PeepPage greets you, age confirms you're 18 or over,
          and your phone number is kept with your account as a contact. We don't message it today.
        </p>
        <label className="auth-check">
          <input type="checkbox" checked={form.agreed} onChange={(e) => form.setAgreed(e.target.checked)} />
          <span>I agree to the <a href="/privacy" target="_blank">privacy policy</a></span>
        </label>
        <FormEnd
          form={form}
          action="Create account"
          question="Already reading with us?"
          switchLabel="Sign in"
        />
      </form>
    </main>
  )
}
