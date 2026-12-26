import { useEffect, useState } from 'react'
import type { OwnStory, StoryInput } from '../../shared/types.ts'
import { fetchOwnStories, sendStory, withdrawStories } from './storiesApi.ts'

export function useOwnStories() {
  const [own, setOwn] = useState<OwnStory[] | null>(null)
  const [error, setError] = useState('')
  const show = (e: unknown) => setError((e as Error).message)

  useEffect(() => {
    fetchOwnStories().then(setOwn, show)
  }, [])

  async function submit(story: StoryInput) {
    setError('')
    try {
      const saved = await sendStory(story)
      setOwn((current) => [saved, ...(current ?? [])])
    } catch (e) {
      show(e)
    }
  }

  async function withdraw() {
    if (!confirm('Delete your stories, including any that are published?')) return
    setError('')
    try {
      await withdrawStories()
      setOwn([])
      // The list above may show one of them.
      location.reload()
    } catch (e) {
      show(e)
    }
  }

  return { own, error, submit, withdraw: () => void withdraw() }
}
