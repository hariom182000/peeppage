// Contract between client and server. Raw PDF bytes never leave the browser;
// only the text excerpts below are sent, and never text past the current page.

// name, phone and age are absent for accounts created before signup asked for them
export type Profile = { name: string; phone: string; age: number }
export type User = { id: string; email: string } & Partial<Profile>

// POST /api/auth/signup | /api/auth/login  {email, password, remember?} -> {user}
// signup also requires the Profile fields
// POST /api/auth/logout -> {ok}      GET /api/auth/me -> {user} | 401
// remember: false gives a browser-session cookie that the server expires after a day
export type Credentials = { email: string; password: string; remember?: boolean }

export type BookProgress = {
  docId: string // client-chosen, stable per user (the fingerprint is fine)
  fileFingerprint: string // SHA-256 hex of the PDF bytes, computed locally
  title: string
  pageCount: number
  lastPage: number // 1-based
  scrollRatio: number // 0..1 within lastPage
  secondsRead: number
  updatedAt: number // epoch ms, set by server
}
// GET /api/books -> {books}     GET /api/books/:docId -> {book}
// PUT /api/books/:docId  BookProgressInput -> {book}     DELETE /api/books/:docId -> {ok}
export type BookProgressInput = Omit<BookProgress, 'docId' | 'updatedAt'>

export type AttentionSignals = {
  source: 'gaze' | 'scroll' // scroll = fallback when there is no webcam
  dwellMs: number // time on the active block
  lookAwayMs: number // gaze off the page/screen; 0 for scroll source
  regressions: number // times the reader went back over this block
  msSinceLastInterrupt: number
  eyesClosedMs: number // current or just-ended stretch with both eyes shut
  headAwayMs: number // current or just-ended stretch with the head turned or nobody in view
  yawns: number // in the last five minutes
  eyesClosedShare: number // 0..1 of the last minute
  eyeOpenness: number // lowest in the last 10s against this reader's open eyes; for the logs
  outOfViewMs: number // current or just-ended stretch with no face in view
  usualMsPerWord: number // this reader's own pace on this book; 0 until there is enough history
  patience: number // above 1 when this reader keeps dismissing help
}

export type ReadingContext = {
  page: number
  activeBlock: string // paragraph currently being read
  priorText: string // text of pages 1..page, truncated from the start if long
}

export type TriggerAction = 'voice_check_in' | 'left_panel_assist'

// POST /api/ai/difficulty: asked once for each page as it is opened
export type DifficultyRequest = { paragraphs: string[] }
export type DifficultyResponse = { hard: number[] } // chance each is hard, 0 to 1

// POST /api/ai/checkin/question
export type QuestionRequest = ReadingContext & { voice: boolean } // false: don't pay for speech
export type QuestionResponse = { question: string; audioBase64: string | null; audioMime: string }

// POST /api/ai/checkin/answer  multipart: audio (file), context (JSON CheckinAnswerMeta)
export type CheckinAnswerMeta = ReadingContext & { question: string }
export type CheckinAnswerResponse = { transcript: string; feedback: string }

// POST /api/ai/assist
export type AssistRequest = ReadingContext & { selection?: string }
export type AssistResponse = {
  definitions: { term: string; meaning: string }[]
  connections: { text: string; page: number }[] // page <= request page
}

export type ApiError = { error: string }

// GET /api/stories -> {stories}: approved ones only
// GET /api/stories/mine -> {stories}: the signed-in reader's own, with status
// POST /api/stories StoryInput -> {story}     DELETE /api/stories/mine -> {ok}
export type Story = { id: string; displayName: string; body: string; createdAt: number }
export type OwnStory = Story & { status: 'pending' | 'approved' }
export type StoryInput = { displayName: string; body: string; consent: boolean }

// GET /api/account -> Account     PUT /api/account Profile -> Account
// DELETE /api/account {password} -> {ok}
export type Account = { email: string; memberSince: number; language: string; profile: Profile | null }

// PUT /api/account/language {language} -> {ok}
// POST /api/ai/explain ExplainRequest -> ExplainResponse
export type ExplainRequest = ReadingContext & { selection?: string; language: string }
export type ExplainResponse = { text: string; audioBase64: string | null } // mp3; null if no voice for it

// GET /api/account/consent -> Consent     PUT /api/account/consent {camera, history} -> Consent
export type Consent = { asked: boolean; camera: boolean; history: boolean }

// GET /api/history/:docId -> Baseline        DELETE /api/history -> {ok}
// PUT /api/history/sessions/:id SessionReport -> {ok}     POST /api/history/nudges NudgeReport -> {ok}
// Nothing is stored unless the reader allowed history.
export type Baseline = { recording: boolean; msPerWord: number; ignored: { still: boolean; help: boolean } }
export type ParagraphRead = { page: number; block: number; words: number; ms: number; rereads: number }
export type SessionReport = {
  docId: string
  source: 'gaze' | 'scroll'
  activeMs: number
  yawns: number
  eyesClosed: number // times
  lookedAway: number // times
  paragraphs: ParagraphRead[] // totals so far; sending again replaces them
}
export type NudgeKind = 'still' | 'help' | 'away' | 'question'
export type NudgeResponse = 'helpful' | 'dismissed'
export type NudgeReport = { sessionId: string; docId: string; kind: NudgeKind; response: NudgeResponse }
// POST /api/history/sweeps: only logged, to judge whether sweep detection works
export type SweepSample = { sweeps: number; screenWords: number; dwellMs: number }

// POST /api/ai/words {paragraphs} -> {words}: once for each page as it is opened
export type Word = { term: string; meaning: string }
/** Prepared about a page before it is read. `paragraph` counts from 0. */
export type PageNotes = { words: Word[]; questions: { paragraph: number; text: string }[]; recall: string }

// POST /api/ai/ask AskRequest -> AskResponse     POST /api/ai/ask/hear (audio) -> HearResponse
/**
 * Something saved on a paragraph; `box` is where it sits, as fractions of the page. For a question asked,
 * `question` and `answer`; for a note, the quoted text and what the reader wrote.
 */
export type Mark = {
  id?: number // once saved
  kind: 'ask' | 'note'
  page: number
  box: { left: number; top: number; right: number; bottom: number }
  question: string
  answer: string
}

export type AskTurn = { question: string; answer: string }
export type AskRequest = ReadingContext & { question: string; history?: AskTurn[]; deeper?: boolean; language?: string; voice: boolean }
export type AskResponse = { answer: string; quotes: string[]; language: string; audioBase64: string | null; refused?: boolean }
export type HearResponse = { transcript: string }
