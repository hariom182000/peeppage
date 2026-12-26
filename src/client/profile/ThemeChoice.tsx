import { setTheme, type ThemeChoice as Choice, useThemeChoice } from '../ui/theme.ts'

const CHOICES: [Choice, string][] = [['light', 'Light'], ['dark', 'Dark'], ['system', 'Match my device']]

export function ThemeChoice() {
  const chosen = useThemeChoice()
  return (
    <section className="note-card">
      <h2 id="theme-title">Appearance</h2>
      <div className="choices" role="radiogroup" aria-labelledby="theme-title">
        {CHOICES.map(([value, label]) => (
          <label key={value}>
            <input type="radio" name="theme" checked={chosen === value} onChange={() => setTheme(value)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </section>
  )
}
