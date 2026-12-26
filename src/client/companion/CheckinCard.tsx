import type { Controller } from './controller.ts'
import type { Checkin, CheckinPhase } from './types.ts'

const PROGRESS: Partial<Record<CheckinPhase, { className: string; text: string }>> = {
  opening_mic: { className: 'companion-note', text: 'Waiting for the microphone…' },
  recording: { className: 'companion-recording', text: 'Recording…' },
  sending: { className: 'companion-note', text: 'Listening back…' },
}

export function CheckinCard({ checkin, controller }: { checkin: Checkin; controller: Controller }) {
  const { phase } = checkin
  const progress = PROGRESS[phase]

  return (
    <section className="companion-card companion-checkin" aria-live="polite">
      <h3>Quick check-in</h3>
      {phase === 'loading' ? (
        <p className="companion-note">Thinking of a question…</p>
      ) : (
        <p>{checkin.question}</p>
      )}
      {phase === 'done' && (
        <>
          <p className="companion-note">You said: {checkin.transcript}</p>
          <p>{checkin.feedback}</p>
        </>
      )}
      {progress && <p className={progress.className}>{progress.text}</p>}
      {checkin.notice && <p className="companion-error">{checkin.notice}</p>}

      <div className="companion-actions">
        {phase === 'asking' && (
          <>
            <button className="companion-primary" onClick={controller.startAnswer}>
              Answer by voice
            </button>
            {checkin.hasAudio && (
              <button onClick={controller.playQuestion}>
                {checkin.needsPlay ? 'Play question' : 'Replay'}
              </button>
            )}
          </>
        )}
        {phase === 'recording' && (
          <button className="companion-primary" onClick={controller.stopAnswer}>
            Stop and send
          </button>
        )}
        <button onClick={controller.dismissCheckin}>{phase === 'done' ? 'Close' : 'Not now'}</button>
      </div>
    </section>
  )
}
