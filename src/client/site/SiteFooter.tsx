import { Link } from '../router/Link.tsx'
import { Brand } from '../ui/Brand.tsx'

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Brand />
        <p>The reading room that notices when you drift.</p>
        <p className="site-privacy">
          Your PDFs and camera video stay on your device. Text from pages you've read, and any voice reply, are
          sent for AI help.
        </p>
        <nav aria-label="Footer">
          {!signedIn && <Link href="/signin">Sign in</Link>}
          <Link href="/faq">FAQ</Link>
          <Link href="/stories">Stories</Link>
          <Link href="/privacy">Privacy</Link>
          <span>© {new Date().getFullYear()} PeepPage</span>
        </nav>
      </div>
    </footer>
  )
}
