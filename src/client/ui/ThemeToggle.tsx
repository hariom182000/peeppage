import { Icon } from './icons.tsx'
import { toggleTheme, useTheme } from './theme.ts'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useTheme() === 'dark'
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button type="button" className={`icon-btn ${className}`} onClick={toggleTheme} aria-label={label} title={label}>
      <Icon name={dark ? 'sun' : 'moon'} size={18} />
    </button>
  )
}
