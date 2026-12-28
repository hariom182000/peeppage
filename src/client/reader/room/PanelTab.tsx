import { Icon } from '../../ui/icons.tsx'
import type { Panel } from './usePanels.ts'

/** A small handle on the edge of the screen that brings a hidden panel back. */
export function PanelTab({ side, onOpen }: { side: Panel; onOpen: () => void }) {
  const label = `Show ${side}`
  return (
    // Keeps a text selection alive, so the margin can offer to explain it.
    <button className={`panel-tab panel-tab-${side}`} aria-label={label} title={label} onMouseDown={(e) => e.preventDefault()} onClick={onOpen}>
      <Icon name={side === 'shelf' ? 'right' : 'left'} size={16} />
    </button>
  )
}
