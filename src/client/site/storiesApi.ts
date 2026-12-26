import type { OwnStory, Story, StoryInput } from '../../shared/types.ts'
import { request } from '../ui/request.ts'

export const fetchStories = async () => (await request<{ stories: Story[] }>('/api/stories')).stories

export const fetchOwnStories = async () =>
  (await request<{ stories: OwnStory[] }>('/api/stories/mine')).stories

export const sendStory = async (story: StoryInput) =>
  (await request<{ story: OwnStory }>('/api/stories', 'POST', story)).story

export const withdrawStories = () => request('/api/stories/mine', 'DELETE')
