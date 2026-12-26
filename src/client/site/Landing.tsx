import type { Story } from '../../shared/types.ts'
import { Classics } from './Classics.tsx'
import { ClosingCta } from './ClosingCta.tsx'
import { FaqPreview } from './FaqPreview.tsx'
import { HowItWorks } from './HowItWorks.tsx'
import { LandingHero } from './LandingHero.tsx'
import { StoriesPreview } from './StoriesPreview.tsx'

/** The public home page. */
export function Landing({ stories }: { stories: Story[] | undefined }) {
  return (
    <>
      <LandingHero />
      <Classics />
      <HowItWorks />
      <StoriesPreview initial={stories} />
      <FaqPreview />
      <ClosingCta />
    </>
  )
}
