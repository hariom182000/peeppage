import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/dm-serif-display/400.css'
import '@fontsource/dm-serif-display/400-italic.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import type { Story } from '../shared/types.ts'
import { App } from './App.tsx'
import './styles.css'
import './ui/ui.css'
import './site/frame.css'
import './site/landing.css'
import './site/classics.css'
import './site/heroArt.css'
import './site/content.css'
import './site/art/art.css'
import './auth/auth.css'
import './auth/signup.css'

const root = document.getElementById('root')!
const prerendered = root.hasChildNodes()
const data = document.getElementById('initial-stories')?.textContent
const stories = data ? (JSON.parse(data) as Story[]) : undefined

const app = (
  <StrictMode>
    <App prerendered={prerendered} stories={stories} />
  </StrictMode>
)

if (prerendered) hydrateRoot(root, app)
else createRoot(root).render(app)
