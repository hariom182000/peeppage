// THE home page layout, for visitors and signed-in readers alike. Add or reorder sections only here
// (see DESIGN.md); scripts/smoke.mjs fails if the two pages drift apart.
import type { ReactNode } from 'react'
import type { Story } from '../../shared/types.ts'
import { Classics } from './Classics.tsx'
import { FaqPreview } from './FaqPreview.tsx'
import { HowItWorks } from './HowItWorks.tsx'
import { StoriesPreview } from './StoriesPreview.tsx'

type Props = { hero: ReactNode; signedIn?: boolean; shelf?: ReactNode; stories?: Story[] | undefined }

export function HomeSections({ hero, signedIn = false, shelf, stories }: Props) {
  return (
    <>
      {hero}
      {shelf}
      <Classics signedIn={signedIn} />
      <HowItWorks />
      <StoriesPreview initial={stories} />
      <FaqPreview />
    </>
  )
}
