/** English plus the 22 languages Sarvam's translation model covers. */
export const LANGUAGES: Record<string, string> = {
  'en-IN': 'English', 'as-IN': 'Assamese', 'bn-IN': 'Bengali', 'brx-IN': 'Bodo', 'doi-IN': 'Dogri',
  'gu-IN': 'Gujarati', 'hi-IN': 'Hindi', 'kn-IN': 'Kannada', 'ks-IN': 'Kashmiri', 'kok-IN': 'Konkani',
  'mai-IN': 'Maithili', 'ml-IN': 'Malayalam', 'mni-IN': 'Manipuri', 'mr-IN': 'Marathi', 'ne-IN': 'Nepali',
  'od-IN': 'Odia', 'pa-IN': 'Punjabi', 'sa-IN': 'Sanskrit', 'sat-IN': 'Santali', 'sd-IN': 'Sindhi',
  'ta-IN': 'Tamil', 'te-IN': 'Telugu', 'ur-IN': 'Urdu',
}

/** The languages Sarvam's Bulbul voice can read aloud. */
export const SPOKEN = ['en-IN', 'hi-IN', 'bn-IN', 'gu-IN', 'kn-IN', 'ml-IN', 'mr-IN', 'od-IN', 'pa-IN', 'ta-IN', 'te-IN']

export const isLanguage = (code: unknown): code is string => typeof code === 'string' && Object.hasOwn(LANGUAGES, code)
