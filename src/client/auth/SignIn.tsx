import { Link } from '../router/Link.tsx'
import { Mark } from '../ui/Brand.tsx'
import { Field } from './Field.tsx'
import { FormEnd } from './FormEnd.tsx'
import type { AuthForm } from './useAuthForm.ts'

/** Returning readers: a quiet bookplate on ink. */
export function SignIn({ form }: { form: AuthForm }) {
  return (
    <main className="signin">
      <form className="signin-card" onSubmit={form.submit} noValidate>
        <Link href="/" className="signin-mark" aria-label="PeepPage home"><Mark size={64} /></Link>
        <p className="eyebrow">PeepPage</p>
        <h1>Welcome <em>back.</em></h1>
        <p className="muted">Your place in the book is where you left it.</p>
        <Field {...form.field('email')} label="Email" type="email" autoComplete="email" maxLength={254} />
        <Field
          {...form.field('password')}
          label="Password"
          type="password"
          autoComplete="current-password"
          maxLength={128}
        />
        <FormEnd form={form} action="Sign in" question="New here?" switchLabel="Create an account" />
      </form>
    </main>
  )
}
