// The colour theme lives on <html data-theme>; index.html sets it before first paint.
// It follows the OS until the reader picks one, which is then remembered.
import { useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'

const KEY = 'peeppage-theme'
// Null while the server renders the public pages.
const system = typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
const current = () => document.documentElement.dataset.theme as Theme

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export type ThemeChoice = Theme | 'system'

function choice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system' // storage blocked
  }
}

const systemTheme = (): Theme => (system?.matches ? 'dark' : 'light')

system?.addEventListener('change', () => {
  if (choice() === 'system') apply(systemTheme())
})

export function setTheme(next: ThemeChoice) {
  try {
    if (next === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    // storage blocked: the choice lasts for this visit
  }
  apply(next === 'system' ? systemTheme() : next)
}

export const toggleTheme = () => setTheme(current() === 'dark' ? 'light' : 'dark')

export const useTheme = () => useSyncExternalStore(subscribe, current, () => 'light' as const)
export const useThemeChoice = () => useSyncExternalStore(subscribe, choice, () => 'system' as const)
