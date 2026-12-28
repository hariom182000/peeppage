import { useEffect, useRef, useState } from 'react'
import { LANGUAGES } from '../../shared/languages.ts'
import type { AskResponse } from '../../shared/types.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { fetchAccount } from '../profile/accountApi.ts'
import { onOpenAsk } from '../roomSlots.ts'
import { ApiFailure, api } from './api.ts'
import type { Controller } from './controller.ts'
import { readingContext } from './passage.ts'
import { startRecording } from './recorder.ts'
import type { Anchor } from './useBeside.ts'
import { playClip, silence } from './voice.ts'

export function useAsk(snapshot: ReaderSnapshot | null, muted: boolean, controller: Controller) {
  const [asked, setAsked] = useState<{ anchor: Anchor; context: ReturnType<typeof readingContext> } | null>(null)
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState<AskResponse | null>(null)
  const [clip, setClip] = useState<HTMLAudioElement | null>(null)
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

  /** Five quiet seconds after the answer is spoken, the card goes; a pointer on it keeps it. */
  function leaveAfter(sound: HTMLAudioElement) {
    sound.onended = () => {
      leaving.current = window.setTimeout(function go() {
        if (document.querySelector('.nudge:hover')) leaving.current = window.setTimeout(go, 1_000)
        else close()
      }, 5_000)
    }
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
  }

  function open() {
    const now = latest.current
    if (!now) return
    job.current = new AbortController()
    controller.setAsking(true)
    setAsked({ anchor: { page: now.page, box: now.box }, context: readingContext(now) })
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
    return () => {
      removeEventListener('keydown', onKey)
      stopListening()
      close()
    }
  }, [])

  function failed(error: unknown) {
    if (job.current.signal.aborted) return
    setBusy(false)
    const spent = error instanceof ApiFailure && error.status === 429
    setNotice(spent ? "You've used today's questions. Keep reading; more tomorrow." : "Couldn't get an answer. Try again?")
  }

  async function send(text = question, spoken = false) {
    if (!asked || !text.trim()) return
    const { signal } = job.current
    stay()
    silence()
    setBusy(true)
    setNotice('')
    try {
      const voice = !muted && (spoken || native) // a typed question in English is answered quietly
      const next = await api.ask({ ...asked.context, question: text, language: native ? language : undefined, voice }, signal)
      if (signal.aborted) return
      const sound = next.audioBase64 ? new Audio(`data:audio/mpeg;base64,${next.audioBase64}`) : null
      setReply(next)
      setClip(sound)
      setBusy(false)
      if (!sound) return
      leaveAfter(sound)
      playClip(sound).catch(() => {})
    } catch (error) {
      failed(error)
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

  return {
    cancelRecording: () => {
      take.current.abort()
      setRecording(false)
    },
    anchor: asked?.anchor, open, close, question, send,
    setQuestion: (text: string) => {
      stay() // typing the next question
      setQuestion(text)
    }, record, stopRecording: () => stop.current(),
    reply, clip, busy, recording, notice, language, languageName: language ? LANGUAGES[language as keyof typeof LANGUAGES] : '',
    native, setNative, replay: () => {
      stay()
      if (clip) void playClip(clip).catch(() => {})
    },
  }
}
