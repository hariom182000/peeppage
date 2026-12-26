import type { StoryInput } from '../../shared/types.ts'
import { STORY_LIMITS } from '../../shared/story-limits.ts'
import { record } from '../ai/record.ts'

// Control characters have no place in a story; newlines survive in the body.
const clean = (value: unknown) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim() : ''

/** Returns the cleaned story, or the reason it cannot be accepted. */
export function parseStory(body: unknown): StoryInput | string {
  const fields = record(body)
  const displayName = clean(fields.displayName).replace(/\s+/g, ' ')
  const text = clean(fields.body).replace(/\n{3,}/g, '\n\n')
  const { nameMax, bodyMin, bodyMax } = STORY_LIMITS
  if (!displayName || displayName.length > nameMax) return `enter a display name of up to ${nameMax} characters`
  if (text.length < bodyMin || text.length > bodyMax) {
    return `your story must be ${bodyMin} to ${bodyMax} characters`
  }
  if (fields.consent !== true) return 'tick the box to allow publishing'
  return { displayName, body: text, consent: true }
}
