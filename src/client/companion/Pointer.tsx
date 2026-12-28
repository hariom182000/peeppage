// A curved arrow from the card to the lines it is about, drawn as the card arrives.
import type { Arrow } from './place.ts'

export function Pointer({ from: [x1, y1], to: [x2, y2] }: Arrow) {
  const sideways = Math.abs(x2 - x1) > Math.abs(y2 - y1) || y1 === y2
  const bend = sideways ? `C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2},` : `C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2},`
  return (
    <svg className="pointer" aria-hidden="true">
      <defs>
        <marker id="pointer-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 10 5 0 10z" />
        </marker>
      </defs>
      <path className="pointer-line" d={`M ${x1} ${y1} ${bend} ${x2} ${y2}`} pathLength={1} markerEnd="url(#pointer-head)" />
    </svg>
  )
}
