const SCRIPTS: [RegExp, string][] = [
  [/\p{Script=Devanagari}/gu, 'hi-IN'],
  [/\p{Script=Bengali}/gu, 'bn-IN'],
  [/\p{Script=Gurmukhi}/gu, 'pa-IN'],
  [/\p{Script=Gujarati}/gu, 'gu-IN'],
  [/\p{Script=Oriya}/gu, 'od-IN'],
  [/\p{Script=Tamil}/gu, 'ta-IN'],
  [/\p{Script=Telugu}/gu, 'te-IN'],
  [/\p{Script=Kannada}/gu, 'kn-IN'],
  [/\p{Script=Malayalam}/gu, 'ml-IN'],
]

/** Picks the voice language from whichever script outweighs the Latin letters. */
export function ttsLanguage(text: string): string {
  const latin = text.match(/[a-z]/gi)?.length ?? 0
  for (const [re, code] of SCRIPTS) if ((text.match(re)?.length ?? 0) > latin) return code
  return 'en-IN'
}
