import { Listening } from './Listening.tsx'
import type { Message } from './messages.ts'
import type { Controller } from './controller.ts'
import type { Checkin } from './types.ts'

/** A check-in question over the page, answerable without going to the margin. */
type Props = { checkin: Checkin; why: Message | undefined; controller: Controller }

export function QuestionNudge({ checkin, why, controller }: Props) {
  const { phase, question, notice, hasAudio } = checkin
  const busy = phase === 'opening_mic' || phase === 'sending'
  return (
    <>
      <strong>{why?.title ?? 'A quick question for you'}</strong>
      {why && <p>{why.text}</p>}
      <p>{question}</p>
      {notice && <p className="companion-error">{notice}</p>}
      <div className="nudge-actions">
        <button className="btn btn-primary" disabled={busy || phase === 'recording'} onClick={controller.startAnswer}>
          {phase === 'sending' ? 'Listening back…' : 'Answer by voice'}
        </button>
        {phase === 'asking' && hasAudio && (
          <button className="btn btn-quiet" onClick={controller.playQuestion}>Hear it</button>
        )}
        <button className="btn btn-quiet" onClick={controller.dismissCheckin}>Not now</button>
      </div>
      {phase === 'recording' && <Listening onStop={controller.stopAnswer} onCancel={controller.dismissCheckin} />}
    </>
  )
}
