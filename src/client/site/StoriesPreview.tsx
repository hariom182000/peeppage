import type { Story } from '../../shared/types.ts'
import { Link } from '../router/Link.tsx'
import { Floaters } from './art/Floaters.tsx'
import { StoryList } from './StoryList.tsx'
import { useStories } from './useStories.ts'

export function StoriesPreview({ initial }: { initial?: Story[] | undefined }) {
  const stories = useStories(initial)
  return (
    <section className="band scene" id="stories" aria-labelledby="stories-title">
      <Floaters scene="stories" />
      <div className="wrap">
        <h2 id="stories-title">From readers</h2>
        <StoryList stories={stories?.slice(0, 3)} />
        <p className="band-more"><Link className="btn btn-quiet" href="/stories">Reader stories and how to share yours</Link></p>
      </div>
    </section>
  )
}
