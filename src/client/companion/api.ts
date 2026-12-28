// Calls to /api/ai/*. Every call has a timeout so a hung request can't stall the companion.
import type {
  AssistRequest, AssistResponse, CheckinAnswerMeta, CheckinAnswerResponse, ExplainRequest, ExplainResponse,
  AskRequest, AskResponse, DifficultyRequest, DifficultyResponse, HearResponse, WordsResponse, QuestionRequest, QuestionResponse,
} from '../../shared/types.ts'

export class ApiFailure extends Error {
  status: number
  constructor(status: number) {
    super(`AI request failed (${status})`)
    this.status = status
  }
}

async function post<T>(path: string, body: FormData | object, signal: AbortSignal, timeoutMs: number) {
  const form = body instanceof FormData
  const res = await fetch(`/api/ai/${path}`, {
    method: 'POST',
    headers: form ? undefined : { 'content-type': 'application/json' },
    body: form ? body : JSON.stringify(body),
    signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
  })
  if (!res.ok) throw new ApiFailure(res.status)
  return (await res.json()) as T
}

const fileExtension = (type: string) =>
  type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : 'webm'

export const api = {
  difficulty: (body: DifficultyRequest) =>
    post<DifficultyResponse>('difficulty', body, new AbortController().signal, 15_000),
  question: (body: QuestionRequest, signal: AbortSignal) =>
    post<QuestionResponse>('checkin/question', body, signal, 45_000),
  answer(audio: Blob, meta: CheckinAnswerMeta, signal: AbortSignal) {
    const form = new FormData()
    form.append('audio', audio, `answer.${fileExtension(audio.type)}`)
    form.append('context', JSON.stringify(meta))
    return post<CheckinAnswerResponse>('checkin/answer', form, signal, 60_000)
  },
  words: (body: DifficultyRequest) => post<WordsResponse>('words', body, new AbortController().signal, 45_000),
  ask: (body: AskRequest, signal: AbortSignal) => post<AskResponse>('ask', body, signal, 60_000),
  hear(audio: Blob, signal: AbortSignal) {
    const form = new FormData()
    form.append('audio', audio, `question.${fileExtension(audio.type)}`)
    return post<HearResponse>('ask/hear', form, signal, 30_000)
  },
  explain: (body: ExplainRequest) =>
    post<ExplainResponse>('explain', body, new AbortController().signal, 60_000),
  assist: (body: AssistRequest, signal: AbortSignal) => post<AssistResponse>('assist', body, signal, 45_000),
}
