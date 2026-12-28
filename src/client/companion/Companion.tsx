import type { ReaderSnapshot } from '../contract.ts'
import { Icon } from '../ui/icons.tsx'
import { Ask } from './Ask.tsx'
import { AssistPanel } from './AssistPanel.tsx'
import { CheckinCard } from './CheckinCard.tsx'
import { HardWords } from './HardWords.tsx'
import { NativeExplain } from './NativeExplain.tsx'
import { Nudge } from './Nudge.tsx'
import { useCompanion } from './useCompanion.ts'
import './companion.css'

export function Companion({ snapshot }: { snapshot: ReaderSnapshot | null }) {
  const { controller, state } = useCompanion(snapshot)
  const { paused, muted, unavailable, checkin, assist } = state

  return (
    <div className="companion">
      <Nudge state={state} snapshot={snapshot} controller={controller} />
      {!unavailable && <Ask snapshot={snapshot} muted={muted} controller={controller} />}
      <HardWords docId={snapshot?.docId} words={state.words} />
      <div className="companion-toggles">
        <button
          className="icon-btn"
          aria-pressed={paused}
          aria-label={paused ? 'Resume interruptions' : 'Pause interruptions'}
          title={paused ? 'Resume interruptions' : 'Pause interruptions'}
          onClick={() => controller.setPaused(!paused)}
        >
          <Icon name={paused ? 'play' : 'pause'} size={16} />
        </button>
        <button
          className="icon-btn"
          aria-pressed={muted}
          aria-label={muted ? 'Unmute voice' : 'Mute voice'}
          title={muted ? 'Unmute voice' : 'Mute voice'}
          onClick={() => controller.setMuted(!muted)}
        >
          <Icon name={muted ? 'muted' : 'sound'} size={16} />
        </button>
      </div>

      {unavailable && (
        <p className="companion-note" role="status">
          AI features are off because the server has no AI key. Reading works as usual.
        </p>
      )}

      {checkin && <CheckinCard checkin={checkin} controller={controller} />}

      {!unavailable && <NativeExplain snapshot={snapshot} muted={muted} />}

      {!unavailable && <AssistPanel assist={assist} snapshot={snapshot} onExplain={controller.explain} />}
    </div>
  )
}
