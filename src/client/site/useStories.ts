import { useEffect, useState } from 'react'
import type { Story } from '../../shared/types.ts'
import { fetchStories } from './storiesApi.ts'

/** Starts from what the server rendered, then asks again for anything newly approved. */
export function useStories(initial: Story[] | undefined) {
  const [stories, setStories] = useState(initial)

  useEffect(() => {
    fetchStories().then(setStories, () => setStories((current) => current ?? []))
  }, [])

  return stories
}
