import type { ReactNode } from 'react'
import type { User } from '../../shared/types.ts'
import { Link } from '../router/Link.tsx'
import { SiteFooter } from './SiteFooter.tsx'
import { SiteHeader } from './SiteHeader.tsx'

type Props = { viewer: User | null; onLogout?: () => void; children: ReactNode }

export function PublicFrame({ viewer, onLogout, children }: Props) {
  return (
    <div className="page">
      <SiteHeader signedIn={Boolean(viewer)}>
        {viewer ? (
          <button className="btn btn-quiet" onClick={onLogout}>Log out</button>
        ) : (
          <>
            <Link className="text-link" href="/signin">Sign in</Link>
            <Link className="btn btn-primary site-cta" href="/signup">Create account</Link>
          </>
        )}
      </SiteHeader>
      <main>{children}</main>
      <SiteFooter signedIn={Boolean(viewer)} />
    </div>
  )
}
