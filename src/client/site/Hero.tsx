import type { ReactNode } from 'react'
import { Floaters } from './art/Floaters.tsx'
import { HeroArt } from './HeroArt.tsx'

/** `children` are the actions and whatever small print sits under them. */
export function Hero({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <section className="hero scene">
      <Floaters scene="hero" />
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1>Your eyes wander. <em>Your page notices.</em></h1>
          <p className="lede">
            PeepPage watches where you're reading through your webcam. Stall on a line or drift off, and it
            asks a short question or explains the word in the way.
          </p>
          {children}
        </div>
        <HeroArt />
      </div>
    </section>
  )
}
