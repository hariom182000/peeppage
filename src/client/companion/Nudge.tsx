// Brings help to the reader's eyes: glass over the page, wherever the margin is.
import { useEffect, useState } from 'react'
import { absence } from '../../shared/attention.ts'
import type { NudgeKind, NudgeResponse } from '../../shared/types.ts'
import type { ReaderSnapshot } from '../contract.ts'
import { addNote } from '../markStore.ts'
import { openAsk } from '../roomSlots.ts'
import { NoteBox } from '../ui/NoteBox.tsx'
import { chime } from './chime.ts'
import { Glass } from './Glass.tsx'
import { MESSAGES } from './messages.ts'
import { stillWait } from './schedule.ts'
import type { Controller } from './controller.ts'
import { QuestionNudge } from './QuestionNudge.tsx'
import type { State } from './types.ts'
import { useAnchor } from './useAnchor.ts'
import { useCallOut } from './useCallOut.ts'
import { usePassing } from './usePassing.ts'
import { useSkimming } from './useSkimming.ts'
import { useStillness } from './useStillness.ts'

const TOP_OF_PAGE = { left: 0, top: 0.01, right: 0.02, bottom: 0.03 }
const ASKING = ['asking', 'opening_mic', 'recording', 'sending']

type Props = { state: State; snapshot: ReaderSnapshot | null; controller: Controller }

export function Nudge({ state, snapshot, controller }: Props) {
  const { paused, muted, unavailable, checkin, assist, reason, recall, writing, asking: ownQuestion, revisit } = state
  const [dismissed, setDismissed] = useState<unknown>(null)
  const note = assist.result?.unprompted && assist.result !== dismissed ? assist.result : null
  const card = note?.definitions[0]
    ? { title: note.definitions[0].term, text: note.definitions[0].meaning }
    : note?.connections[0] && { title: `From page ${note.connections[0].page}`, text: note.connections[0].text }
  const [seenStuck, setSeenStuck] = useState(0)
  const stuck = assist.stuck > 0 && assist.stuck !== seenStuck && !card && !revisit // the count restarts per book
  usePassing(stuck && assist.stuck, 5_000, () => setSeenStuck(assist.stuck), true)
  usePassing(!writing && recall, 20_000, controller.clearRecall)
  const away = snapshot && !paused && !checkin && !ownQuestion && !writing && !revisit ? absence(snapshot.signals) : null
  const { called, answer } = useCallOut(away, Boolean(snapshot) && !absence(snapshot!.signals), muted, controller.noteNudge)
  const quiet = Boolean(snapshot) && !revisit && !paused && !checkin && !card && !called && !stuck && !recall && !writing && !ownQuestion
  const { skimming, clear: clearSkim } = useSkimming(quiet)
  const wait = () => {
    const { msPerWord, ignored } = controller.baseline()
    return stillWait(snapshot?.screenWords ?? 0, msPerWord, ignored.still)
  }
  const { still, clear } = useStillness(quiet && !skimming, wait, snapshot?.sweeps ?? 0)

  useEffect(() => {
    if (note && !muted) chime()
  }, [note, muted])

  // An ignored card steps aside after a minute; it stays in the margin.
  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => setDismissed(note), 60_000)
    return () => clearTimeout(timer)
  }, [note])

  /** Two buttons that close the card and record what the reader made of it. */
  const verdict = (kind: NudgeKind, close: () => void, yes: string, no: string) => {
    const say = (response: NudgeResponse) => () => {
      controller.feedback(kind, response)
      close()
    }
    return (
      <div className="nudge-actions">
        <button className="btn btn-primary" onClick={say('helpful')}>{yes}</button>
        <button className="btn btn-quiet" onClick={say('dismissed')}>{no}</button>
      </div>
    )
  }

  const head = (key: string) => (
    <>
      <strong>{MESSAGES[key]!.title}</strong>
      <p>{MESSAGES[key]!.text}</p>
    </>
  )

  const asking = checkin && ASKING.includes(checkin.phase) ? checkin : null
  // Whatever appears lights the paragraph it came up on. Not while skimming: that one is scrolling away.
  // A page that has not moved points at no paragraph, so that nudge lights none.
  const subject = called || asking?.question || note || (stuck && assist.stuck)
  const anchor = useAnchor(subject || null, snapshot)
  const recallCard = recall && (
    <Glass shape="card" onClose={controller.clearRecall}>
      <strong>In your own words</strong>
      <p>{recall.question}</p>
      <NoteBox
        key={recall.question}
        label="Write it, to keep it"
        autoFocus={false}
        cancel="Skip"
        onCancel={() => {
          controller.feedback('question', 'dismissed')
          controller.clearRecall()
        }}
        onSave={async (text) => {
          // A note on the whole page, tagged in its top corner.
          const saved = await addNote(recall.docId, recall.page, TOP_OF_PAGE, recall.question, text)
          if (!saved) return false
          controller.feedback('question', 'helpful')
          controller.clearRecall()
          return true
        }}
      />
    </Glass>
  )
  // Someone writing is left alone; the card they are writing on stays.
  if (writing) return recallCard
  if (ownQuestion || revisit) return null

  if (called && !paused) {
    return (
      <Glass shape="pill" anchor={anchor} onClose={answer}>
        {head(called)}
        {verdict('away', answer, "I'm here", 'I was reading')}
      </Glass>
    )
  }
  if (asking) {
    return (
      <Glass shape="card" anchor={anchor} onClose={controller.dismissCheckin}>
        <QuestionNudge checkin={asking} why={MESSAGES[reason]} controller={controller} />
      </Glass>
    )
  }
  if (card) {
    const close = () => setDismissed(assist.result)
    return (
      <Glass shape="card" anchor={anchor} onClose={close}>
        {reason === 'struggling' && <p>{MESSAGES.struggling!.title}</p>}
        <strong>{card.title}</strong>
        <p>{card.text}</p>
        {verdict('help', close, 'Helpful', 'Not helpful')}
      </Glass>
    )
  }
  if (stuck) {
    const close = () => setSeenStuck(assist.stuck)
    return (
      <Glass shape="card" anchor={anchor} onClose={close}>
        <strong>Stuck on this part?</strong>
        <p>Ask what's unclear and I'll point you to the lines.</p>
        <div className="nudge-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              close()
              openAsk()
            }}
          >
            Ask about it
          </button>
          <button className="btn btn-quiet" onClick={close}>I'm fine</button>
        </div>
      </Glass>
    )
  }
  if (recallCard) return recallCard
  if (skimming) {
    return (
      <Glass shape="pill" onClose={clearSkim}>
        {head('skimming')}
        {verdict('still', clearSkim, 'Got it', 'I meant to')}
      </Glass>
    )
  }
  if (!still) return null
  return (
    <Glass shape="pill" onClose={clear}>
      {head('still')}
      {verdict('still', clear, "I'm reading", 'Not now')}
      {!unavailable && (
        <button className="btn btn-quiet" onClick={() => controller.explain()}>Help with this passage</button>
      )}
    </Glass>
  )
}
