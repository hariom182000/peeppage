// What each sign says to the reader. Keys are the reasons the detectors and the nudge rules report.
export type Message = { title: string; text: string; say?: string }

export const MESSAGES: Record<string, Message> = {
  'eyes closed': { title: 'Resting your eyes?', text: 'They have been closed for a few seconds.', say: 'Hey, are you still awake?' },
  'out of view': { title: 'Hey, you there?', text: "I can't see you at the screen.", say: 'Hey, are you there?' },
  'head turned away': { title: 'Something caught your attention?', text: 'You turned away from the page.', say: 'The page is over here.' },
  'looked away': { title: 'Eyes wandering?', text: 'You have been looking off the page.', say: "Let's come back to the page." },
  drowsy: { title: 'You look sleepy', text: 'Your eyes were heavy over the last minute. A short break may help.' },
  yawning: { title: 'That was a yawn or two', text: 'A stretch or some water might help.' },
  struggling: { title: 'This part is taking a while', text: 'Here is some help with it.' },
  still: { title: 'Still with us?', text: "You haven't scrolled for a bit." },
  skimming: { title: 'Skimming?', text: "You're moving quickly. Slow down if this part matters." },
}
