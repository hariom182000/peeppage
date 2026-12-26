import { Icon } from '../../ui/icons.tsx'
import type { Camera } from './useCamera.ts'

/** Header pill: eye-tracking state at a glance, one click to change it. */
export function EyeToggle({ camera }: { camera: Camera }) {
  const off = camera.status === 'off'
  return (
    <button
      className={off ? 'eye-pill' : 'eye-pill eye-pill-on'}
      onClick={off ? () => void camera.turnOn() : camera.turnOff}
      aria-label={off ? 'Turn on eye tracking' : 'Turn off eye tracking'}
    >
      <Icon name="eye" size={16} />
      <span>{off ? 'Eye tracking off' : 'Eye tracking on'}</span>
    </button>
  )
}
