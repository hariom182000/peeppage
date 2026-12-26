import type { ReactNode } from 'react'
import { Link } from '../router/Link.tsx'
import { Brand } from '../ui/Brand.tsx'
import { ThemeToggle } from '../ui/ThemeToggle.tsx'

const SIGNED = [['/', 'Home'], ['/library', 'My library'], ['/profile', 'Profile']]
const VISITOR = [['/', 'Home'], ['/stories', 'Stories'], ['/faq', 'FAQ']]

/** One header for every page outside the reading room. `children` are the page's own actions. */
export function SiteHeader({ signedIn, children }: { signedIn: boolean; children?: ReactNode }) {
  return (
    <header className="site-header">
      <div className="wrap site-bar">
        <Link href="/" className="brand-link"><Brand /></Link>
        <nav className="site-nav" aria-label="Main">
          {(signedIn ? SIGNED : VISITOR).map(([href, label]) => <Link key={href} href={href!}>{label}</Link>)}
        </nav>
        <div className="site-actions">
          <ThemeToggle />
          {children}
        </div>
      </div>
    </header>
  )
}
