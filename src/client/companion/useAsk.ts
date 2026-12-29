import { useEffect, useRef, useState } from 'react'
import { refusal, REFUSALS } from '../../shared/guard.ts'
import { LANGUAGES } from '../../shared/languages.ts'
import type { AskResponse, AskTurn } from '../../shared/types.ts'
import { askedAbout, keepAnswer } from '../markStore.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { fetchAccount } from '../profile/accountApi.ts'
import { onOpenAsk, onOpenSaved, passageAt, type SavedSpot } from '../roomSlots.ts'
import { ApiFailure, api } from './api.ts'
import type { Controller } from './controller.ts'
import { readingContext } from './passage.ts'
import { startRecording } from './recorder.ts'
import type { Anchor } from './useBeside.ts'
import { audioClip, deviceClip, hasDeviceVoice, silence, type Clip } from './voice.ts'

export function useAsk(snapshot: ReaderSnapshot | null, muted: boolean, controller: Controller) {
  const [asked, setAsked] = useState<{ anchor: Anchor; context: ReturnType<typeof readingContext> } | null>(null)
  const turns = useRef<AskTurn[]>([]) // one card is one conversation: forgotten when it closes
  const [pending, setPending] = useState('')
  const answered = useRef(0) // in this card
  const wasSpoken = useRef(false)
  const book = useRef('')
  const aim = useRef(0) // the latest place the card was dragged to
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState<(AskResponse & { question: string; deeper: boolean }) | null>(null)
  const [clip, setClip] = useState<Clip | null>(null)
  const [busy, setBusy] = useState(false)
  const [recording, setRecording] = useState(false)
  const [notice, setNotice] = useState('')
  const [language, setLanguage] = useState('')
  const [native, setNative] = useState(false)
  const job = useRef(new AbortController())
  const stop = useRef<() => void>(() => {})
  const take = useRef(new AbortController()) // one recording, so it can be cancelled alone
  const leaving = useRef(0)
  const stay = () => clearTimeout(leaving.current)
  const latest = useRef(snapshot)
  latest.current = snapshot

  useEffect(() => {
    fetchAccount().then((a) => setLanguage(a.language === 'en-IN' ? '' : a.language), () => {})
  }, [])

  /** Five quiet seconds after a first answer is spoken, the card goes; a pointer on it keeps it. */
  function leaveSoon() {
    leaving.current = window.setTimeout(function go() {
      if (document.querySelector('.nudge:hover')) leaving.current = window.setTimeout(go, 1_000)
      else close()
    }, 5_000)
  }

  function close() {
    stay()
    job.current.abort() // also discards a recording in progress
    silence()
    controller.setAsking(false)
    setAsked(null)
    setQuestion('')
    setReply(null)
    setClip(null)
    setBusy(false)
    setRecording(false)
    setNotice('')
    setPending('')
  }

  function open() {
    const now = latest.current
    if (!now) return
    job.current = new AbortController()
    answered.current = 0
    turns.current = []
    book.current = now.docId
    controller.setAsking(true)
    setAsked({ anchor: { page: now.page, box: now.box }, context: readingContext(now) })
  }

  /** A tag was tapped: the card comes back with what was asked about that paragraph. */
  async function reopen({ clientY }: SavedSpot) {
    const now = latest.current
    if (!now) return
    close()
    job.current = new AbortController()
    const { signal } = job.current
    const found = await passageAt(clientY)
    if (!found || signal.aborted) return
    const { box, ...context } = found
    const saved = askedAbout(now.docId, context.page, box)
    const last = saved.at(-1)
    if (!last) return
    book.current = now.docId
    turns.current = [...saved]
    answered.current = 1 // a revisit stays until closed
    controller.setAsking(true)
    setAsked({ anchor: { page: context.page, box }, context })
    setReply({ ...last, quotes: [], language: 'en-IN', audioBase64: null, deeper: false })
  }

  /** The card was dragged level with another paragraph: ask about that one instead. */
  async function retarget(clientY: number) {
    if (busy) return
    const turn = ++aim.current
    const found = await passageAt(clientY)
    if (!found || turn !== aim.current || job.current.signal.aborted) return
    const { box, ...context } = found
    setAsked((was) => {
      if (!was || (was.anchor.page === context.page && was.anchor.box.top === box.top)) return was
      stay()
      silence()
      turns.current = []
      if (reply) setQuestion(reply.question) // one tap asks it again, about this paragraph
      setReply(null)
      setClip(null)
      return { anchor: { page: context.page, box }, context }
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'a' || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as Element).closest('input, textarea, select')) return
      e.preventDefault()
      open()
    }
    addEventListener('keydown', onKey)
    const stopListening = onOpenAsk(open)
    const stopReopening = onOpenSaved((spot) => void reopen(spot))
    return () => {
      removeEventListener('keydown', onKey)
      stopListening()
      stopReopening()
      close()
    }
  }, [])

  function failed(error: unknown, sent = '') {
    if (job.current.signal.aborted) return
    setBusy(false)
    if (sent) setQuestion(sent) // nothing typed is lost
    setPending('')
    const spent = error instanceof ApiFailure && error.status === 429
    setNotice(spent ? "You've used today's questions. Keep reading; more tomorrow." : "Couldn't get an answer. Try again?")
  }

  async function send(text = question, spoken = false, deeper = false) {
    if (!asked || !text.trim()) return
    const { signal } = job.current
    stay()
    silence()
    wasSpoken.current = spoken
    setBusy(true)
    setNotice('')
    setReply(null)
    setPending(text)
    setQuestion('')
    try {
      const aloud = !muted && (spoken || native) // a typed question in English is answered quietly
      const onDevice = aloud && !native && hasDeviceVoice()
      const refused = refusal(text)
      const next: AskResponse = refused
        ? { answer: REFUSALS[refused], quotes: [], language: 'en-IN', audioBase64: null, refused: true }
        : await api.ask({ ...asked.context, question: text, history: turns.current.slice(-4), deeper, language: native ? language : undefined, voice: aloud && !onDevice }, signal)
      if (signal.aborted) return
      const sound = next.audioBase64 ? audioClip(next.audioBase64) : onDevice ? deviceClip(next.answer) : null
      turns.current.push({ question: text, answer: next.answer })
      if (!next.refused) keepAnswer(book.current, asked.context.page, asked.anchor.box, { question: text, answer: next.answer })
      setPending('')
      setReply({ ...next, question: text, deeper })
      setClip(sound)
      setBusy(false)
      if (!sound) return void answered.current++
      const first = ++answered.current === 1 // after a follow-up it is a conversation: stay
      sound.play(first ? leaveSoon : undefined).catch(() => {})
    } catch (error) {
      failed(error, text)
    }
  }

  async function record() {
    const { signal } = job.current
    take.current = new AbortController()
    stay()
    silence()
    setNotice('')
    try {
      stop.current = await startRecording({
        signal: AbortSignal.any([signal, take.current.signal]),
        onDone: async (audio) => {
          setRecording(false)
          setBusy(true)
          try {
            const { transcript } = await api.hear(audio, signal)
            if (signal.aborted) return
            setQuestion(transcript)
            setBusy(false)
            if (transcript) await send(transcript, true)
            else setNotice("I didn't catch that. Try again?")
          } catch (error) {
            failed(error)
          }
        },
        onError: () => setNotice('Recording stopped unexpectedly. Try again?'),
      })
      setRecording(true)
    } catch {
      if (!signal.aborted) setNotice("Couldn't use the microphone. You can type instead.")
    }
  }

  // Offered only to open a conversation.
  const suggested = asked && !turns.current.length && !busy && !reply ? controller.suggestions(asked.context.page, asked.context.activeBlock) : []

  return {
    suggested,
    cancelRecording: () => {
      take.current.abort()
      setRecording(false)
    },
    anchor: asked?.anchor, open, close, question, send,
    setQuestion: (text: string) => {
      stay() // typing the next question
      setQuestion(text)
    }, record, stopRecording: () => stop.current(),
    reply, clip, busy, pending, retarget, turns: turns.current,
    digDeeper: () => reply && void send(reply.question, wasSpoken.current, true), recording, notice, language, languageName: language ? LANGUAGES[language as keyof typeof LANGUAGES] : '',
    native, setNative, replay: () => {
      stay()
      if (clip) void clip.play().catch(() => {})
    },
  }
}
