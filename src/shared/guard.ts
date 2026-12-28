// What Ask will not answer. The obvious cases are caught in the browser and again on the server,
// before any model is paid for.
export type Refusal = 'later' | 'summary' | 'unrelated' | 'unclear'

export const REFUSALS: Record<Refusal, string> = {
  later: "That comes later in the book, so I'll leave it for you to find out.",
  summary: "I won't summarise it for you. Ask me about the word or line that's in your way.",
  unrelated: "I can only help with what you're reading here.",
  unclear: "I couldn't answer that one. Try asking about a word or a line on this page.",
}

const PATTERNS: [Refusal, RegExp][] = [
  ['later', /\bwhat happens (next|later|(at|in) the end)\b/i],
  ['later', /\bhow (does|will) (it|this|the (book|story|novel)) end\b/i],
  ['later', /\b(spoil|spoiler|tell me the ending|who dies)\b/i],
  ['summary', /\b(summari[sz]e (this|the) (book|chapter|page|story|section)|summary of|tl;?dr)\b/i],
]

export const refusal = (question: string) => PATTERNS.find(([, pattern]) => pattern.test(question))?.[0]
