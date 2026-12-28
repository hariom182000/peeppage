import type { Story } from '../../shared/types.ts'
import { ClosingCta } from './ClosingCta.tsx'
import { HomeSections } from './HomeSections.tsx'
import { LandingHero } from './LandingHero.tsx'

/** The public home page: the shared layout, plus an invitation to sign up. */
export function Landing({ stories }: { stories: Story[] | undefined }) {
  return (
    <>
      <HomeSections hero={<LandingHero />} stories={stories} />
      <ClosingCta />
    </>
  )
}
