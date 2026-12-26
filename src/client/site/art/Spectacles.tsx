// PeepPage's signature object: reading glasses, engraved like a banknote. Drawn here, no image assets.

export type Ink = 'terracotta' | 'gold' | 'ink' | 'rose'

const LENS = {
  panto: 'M42 92C44 58 76 52 113 54s72 8 71 36c-2 50-32 76-70 76S40 140 42 92Z',
  round: 'M46 108c0-36 30-64 68-64s68 28 68 64-30 62-68 62-68-26-68-62Z',
}
// The temples run back from the hinges and curl behind the ears.
const TEMPLES = 'M46 82 24 66Q14 58 26 48l82-30q22-7 30 16M354 82l22-16q10-8-2-18l-82-30q-22-7-30 16'
const BRIDGE = 'M180 86q20-24 40 0'
const WORDS = 'M66 92h34m10 0h46M62 108h58m10 0h28M70 124h28m10 0h42M84 140h50'

/** `id` keeps the gradients of each drawing apart. */
export function Spectacles({ id, ink, shape = 'panto' }: { id: string; ink: Ink; shape?: keyof typeof LENS }) {
  const lens = LENS[shape]
  const frame = `url(#${id}-frame)`
  const engraving = `url(#${id}-engraving)`
  return (
    <svg className={`specs specs-${ink}`} viewBox="0 0 400 190" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="specs-light" />
          <stop offset=".45" className="specs-mid" />
          <stop offset=".62" className="specs-light" />
          <stop offset="1" className="specs-dark" />
        </linearGradient>
        <pattern id={`${id}-engraving`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <path d="M0 1h5" className="specs-line" />
        </pattern>
        <clipPath id={`${id}-clip`}><path d={lens} /></clipPath>
      </defs>

      <path d={TEMPLES} className="specs-stroke specs-edge" strokeWidth="17" />
      <path d={TEMPLES} className="specs-stroke" stroke={frame} strokeWidth="13" />
      <path d={TEMPLES} className="specs-stroke" stroke={engraving} strokeWidth="13" />

      {[undefined, 'translate(400 0) scale(-1 1)'].map((mirror, side) => (
        <g key={side} transform={mirror}>
          <path d={lens} className="specs-glass" />
          <g clipPath={`url(#${id}-clip)`}>
            {[20, 31, 42, 53, 64, 75].map((r) => (
              <ellipse key={r} cx="150" cy="152" rx={r * 1.5} ry={r} className="specs-guilloche" />
            ))}
            {/* what is being read, seen through the lens */}
            <path d={WORDS} className="specs-words" />
            <path d="M52 112 104 50h26L60 134ZM70 150l76-92h10l-78 96Z" className="specs-glint" />
          </g>
          <path d={lens} className="specs-stroke specs-edge" strokeWidth="21" />
          <path d={lens} className="specs-stroke" stroke={frame} strokeWidth="16" />
          <path d={lens} className="specs-stroke" stroke={engraving} strokeWidth="16" />
          <path d={lens} className="specs-stroke specs-rim" strokeWidth="2" />
          <path d="M40 74 22 78l2 22 20-2Z" fill={frame} className="specs-hinge" />
          <circle cx="31" cy="83" r="2.6" className="specs-rivet" />
          <circle cx="32" cy="93" r="2.6" className="specs-rivet" />
        </g>
      ))}

      <path d={BRIDGE} className="specs-stroke specs-edge" strokeWidth="14" />
      <path d={BRIDGE} className="specs-stroke" stroke={frame} strokeWidth="10" />
      <path d={BRIDGE} className="specs-stroke" stroke={engraving} strokeWidth="10" />
    </svg>
  )
}
