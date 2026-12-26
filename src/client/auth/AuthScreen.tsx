import type { User } from '../../shared/types.ts'
import { ThemeToggle } from '../ui/ThemeToggle.tsx'
import type { AuthMode } from './authApi.ts'
import { SignIn } from './SignIn.tsx'
import { SignUp } from './SignUp.tsx'
import { useAuthForm } from './useAuthForm.ts'

export function AuthScreen({ mode, onSignedIn }: { mode: AuthMode; onSignedIn: (user: User) => void }) {
  const form = useAuthForm(mode, onSignedIn)
  return (
    <>
      {form.signup ? <SignUp form={form} /> : <SignIn form={form} />}
      <ThemeToggle className="theme-corner" />
    </>
  )
}
