import type { Prefs } from './types.ts'

const PREFS_KEY = 'peeppage.companion'

export function loadPrefs(): Prefs {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}')
    return { paused: saved.paused === true, muted: saved.muted === true }
  } catch {
    return { paused: false, muted: false }
  }
}

export function savePrefs(prefs: Prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // Storage blocked: the toggles still work for this visit.
  }
}
