import { Icon } from '../../ui/icons.tsx'
import type { Camera } from './useCamera.ts'

const STATE = { off: 'off', starting: 'starting', resuming: 'resuming', calibrating: 'calibrating', on: 'on' }

/** Eye tracking at a glance, one click to change it. */
export function EyeToggle({ camera, seen }: { camera: Camera; seen: boolean }) {
  const off = camera.status === 'off'
  const state = camera.status === 'on' && !seen ? "on, but can't see you" : STATE[camera.status]
  return (
    <button
      className={off ? 'icon-btn eye-dot' : 'icon-btn eye-dot eye-dot-on'}
      onClick={off ? () => void camera.turnOn() : camera.turnOff}
      aria-label={off ? 'Turn on eye tracking' : 'Turn off eye tracking'}
      title={`Eye tracking ${state}`}
    >
      <Icon name="eye" size={18} />
    </button>
  )
}
