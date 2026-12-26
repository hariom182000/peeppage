import type { ReaderSnapshot } from '../contract.ts'
import { AssistPanel } from './AssistPanel.tsx'
import { CheckinCard } from './CheckinCard.tsx'
import { useCompanion } from './useCompanion.ts'
import './companion.css'

export function Companion({ snapshot }: { snapshot: ReaderSnapshot | null }) {
  const { controller, state } = useCompanion(snapshot)
  const { paused, muted, unavailable, checkin, assist } = state

  return (
    <div className="companion">
      <div className="companion-toggles">
        <button aria-pressed={paused} onClick={() => controller.setPaused(!paused)}>
          {paused ? 'Resume interruptions' : 'Pause interruptions'}
        </button>
        <button aria-pressed={muted} onClick={() => controller.setMuted(!muted)}>
          {muted ? 'Unmute voice' : 'Mute voice'}
        </button>
      </div>

      {unavailable && (
        <p className="companion-note" role="status">
          AI features are off because the server has no AI key. Reading works as usual.
        </p>
      )}

      {checkin && <CheckinCard checkin={checkin} controller={controller} />}

      {!unavailable && <AssistPanel assist={assist} snapshot={snapshot} onExplain={controller.explain} />}
    </div>
  )
}
