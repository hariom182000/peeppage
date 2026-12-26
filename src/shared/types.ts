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
}

export type ReadingContext = {
  page: number
  activeBlock: string // paragraph currently being read
  priorText: string // text of pages 1..page, truncated from the start if long
}

export type TriggerAction = 'voice_check_in' | 'left_panel_assist' | 'none'

// POST /api/ai/gate
export type GateRequest = { signals: AttentionSignals; page: number; activeBlock: string }
export type GateResponse = { action: TriggerAction; confidence: number }

// POST /api/ai/checkin/question
export type QuestionRequest = ReadingContext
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
export type Account = { email: string; memberSince: number; profile: Profile | null }
