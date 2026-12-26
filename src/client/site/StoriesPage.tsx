import type { Story, User } from '../../shared/types.ts'
import { ShareStory } from './ShareStory.tsx'
import { StoryList } from './StoryList.tsx'
import { useStories } from './useStories.ts'

export function StoriesPage({ viewer, stories: initial }: { viewer: User | null; stories: Story[] | undefined }) {
  const stories = useStories(initial)
  return (
    <div className="wrap content">
      <header className="content-head">
        <p className="eyebrow">Reader stories</p>
        <h1>What reading with PeepPage is like.</h1>
        <p className="lede">In readers' own words, published only with their permission.</p>
      </header>
      <StoryList stories={stories} />
      <ShareStory viewer={viewer} />
    </div>
  )
}
