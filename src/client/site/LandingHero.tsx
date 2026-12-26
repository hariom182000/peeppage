import { Link } from '../router/Link.tsx'
import { Hero } from './Hero.tsx'

export function LandingHero() {
  return (
    <Hero eyebrow="A PDF reader with eye tracking">
      <div className="actions">
        <Link className="btn btn-primary btn-large" href="/signup">Create your account</Link>
        <Link className="btn btn-quiet btn-large" href="/signin">Sign in</Link>
      </div>
      <p className="hero-private">
        Your PDF and camera video never leave your device. <a href="#how">See how it works</a>
      </p>
    </Hero>
  )
}
