import type { Story } from '../../shared/types.ts'
import { SAMPLE_STORIES } from './sampleStories.ts'

/** Approved stories, or clearly labelled samples until there are some. Text is rendered as plain text. */
export function StoryList({ stories }: { stories: Story[] | undefined }) {
  if (!stories) return <p className="stories-empty">Loading stories…</p>
  const samples = !stories.length
  return (
    <ul className="stories">
      {(samples ? SAMPLE_STORIES : stories).map((story) => (
        <li key={story.id}>
          <figure className="note-card">
            {samples && <span className="sample-tag">Sample review</span>}
            <blockquote>{story.body}</blockquote>
            <figcaption>{story.displayName}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
