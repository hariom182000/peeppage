// Large glasses tumbling around a section, each placed by its own class in art.css.
import { Spectacles, type Ink } from './Spectacles.tsx'

type Piece = [spot: string, ink: Ink, shape: 'panto' | 'round']

const SCENES: Record<string, Piece[]> = {
  hero: [['hero-1', 'terracotta', 'panto'], ['hero-2', 'gold', 'round'], ['hero-3', 'ink', 'round'], ['hero-4', 'rose', 'panto']],
  how: [['left-high', 'gold', 'panto'], ['right-high', 'terracotta', 'round'], ['left-low', 'rose', 'round']],
  stories: [['left-high', 'terracotta', 'round'], ['right-low', 'ink', 'panto']],
  faq: [['right-high', 'gold', 'round'], ['left-low', 'terracotta', 'panto']],
  closing: [['left-mid', 'rose', 'panto'], ['right-mid', 'gold', 'panto']],
}

/** The host section must be positioned and clip its overflow (class "scene"). */
export function Floaters({ scene }: { scene: keyof typeof SCENES }) {
  return (
    <div className="floaters" aria-hidden="true">
      {SCENES[scene]!.map(([spot, ink, shape]) => (
        <span key={spot} className={`floater at-${spot}`}>
          <span className="floater-drift">
            <Spectacles id={`${scene}-${spot}`} ink={ink} shape={shape} />
          </span>
        </span>
      ))}
    </div>
  )
}
