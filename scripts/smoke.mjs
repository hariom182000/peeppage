// Smoke test: builds the front-end preview, serves it and clicks through it in headless Chrome.
// Needs Google Chrome (set CHROME to its path if it is not in the usual macOS place).
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, preview } from 'vite'
import { openBrowser } from './browser.mjs'
import { samplePdf } from './sample-pdf.mjs'

const configFile = 'vite.demo.config.ts'
await build({ configFile, logLevel: 'error' })
const server = await preview({ configFile, preview: { port: 4599 } })
const base = server.resolvedUrls.local[0]

const dir = mkdtempSync(join(tmpdir(), 'peeppage-smoke-'))
const pdf = join(dir, 'Smoke test.pdf')
writeFileSync(pdf, samplePdf('A page to check that reading works.'))

const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--remote-debugging-port=9377', `--user-data-dir=${join(dir, 'profile')}`,
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', 'about:blank',
], { stdio: 'ignore' })

let failed = 0
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${ok || !detail ? '' : `: ${detail}`}`)
  if (!ok) failed++
}

try {
  const page = await openBrowser(9377)
  const sections = () => page.run(`[...document.querySelectorAll('main > section')].map((s) => s.id || s.classList[0]).join(' ')`)
  const shows = (selector) => page.until(`!!document.querySelector('${selector}')`)
  const same = async (name, expected) => check(name, await page.until(`!!document.querySelector('#faq')`) && (await sections()) === expected, await sections())

  await page.go(base)
  await same('visitor home sections', 'hero classics how stories faq closing')
  await page.click('Create your account')
  await page.click('Try the demo')
  await same('signed-in home sections', 'hero classics how stories faq')

  await page.run(`(() => {
    const real = window.fetch
    const replies = { difficulty: { hard: [] }, words: { words: [{ term: 'reading', meaning: 'Looking at words.' }] },
      ask: { answer: 'It is about checking.', quotes: ['reading works'], language: 'en-IN', audioBase64: null } }
    window.fetch = (url, options) => {
      const reply = replies[String(url).split('/api/ai/')[1]]
      return reply ? Promise.resolve(Response.json(reply)) : real(url, options)
    }
  })()`)
  await page.upload(pdf)
  check('adding a PDF opens the reader and draws the page', await shows('.room canvas'))
  // The stand-in server has no AI, so fixed replies stand in for it from here.
  check('asks before touching the camera', await shows('#consent-title') && !(await page.run(`!!document.getElementById('webgazerVideoFeed')`)))
  await page.click('Read without eye tracking')
  check('the reading page opens calm: margin and shelf closed', await page.run(`[...document.querySelectorAll('.room-side, .room-shelf, .room-menu')].every((e) => !e.offsetParent && getComputedStyle(e).display === 'none')`))
  await page.run(`document.querySelector('[aria-label="Show margin"]').click()`)
  check('the edge handle opens the margin', await page.until(`!!document.querySelector('.room-side-open')`))
  await page.run(`dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`)
  check('Escape closes it', await page.until(`!document.querySelector('.room-side-open')`))
  await page.until(`!!document.querySelector('.ask-button:not(:disabled)')`)
  await page.click('Ask')
  check('Ask opens the glass card', await page.until(`!!document.querySelector('.ask-form')`))
  check('the card can be dragged', await page.run(`!!document.querySelector('.ask-head.drag-handle')`))
  check('the mic sits in the question field', await page.run(`!!document.querySelector('.ask-form [aria-label="Ask by voice"]')`))
  check('asking lights the paragraph', await page.until(`!!document.querySelector('.para-light')`))
  await page.run(`(() => {
    const input = document.querySelector('.ask-form input')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'What is this about?')
    input.dispatchEvent(new Event('input', { bubbles: true }))
    setTimeout(() => document.querySelector('.ask-form').requestSubmit(), 100)
  })()`)
  check('the answer appears on the card', await page.until(`document.querySelector('.ask-answer p')?.textContent === 'It is about checking.'`))
  check('its source words are marked', await page.until(`document.querySelectorAll('.para-line').length === 1`))
  check('a hard word is underlined', await page.until(`CSS.highlights.has('hard-words')`))
  await page.run(`dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`)
  check('Escape closes the card', await page.until(`!document.querySelector('.ask-form') && !document.querySelector('.para-light')`))
  // The shortest wait is 30s; each try lasts up to 10s.
  let nudged = false
  for (let i = 0; i < 4 && !nudged; i++) nudged = await shows('.nudge')
  check('a still page gets a nudge', nudged)
  await page.run(`dispatchEvent(new WheelEvent('wheel'))`)
  check('scrolling clears the nudge', await page.until(`!document.querySelector('.nudge')`))
  check('reading progress is saved', await page.until(`(localStorage.getItem('demo-books') ?? '').includes('Smoke test')`))
  await page.go(base)
  await same('home with a book adds only the shelf', 'hero shelf classics how stories faq')
  await page.run(`HTMLInputElement.prototype.click = () => { window.pickerOpened = true }`)
  await page.run(`document.querySelector('.shelf-item').click()`)
  check('a shelf book opens the reader', await shows('.room'))
  check('a shelf book never opens a file picker', !(await page.run('window.pickerOpened === true')))

  await page.go(base)
  await page.run(`new Promise((done) => { const r = indexedDB.deleteDatabase('peeppage-reader'); r.onsuccess = r.onerror = r.onblocked = () => done() })`)
  await page.go(base)
  await shows('.shelf-item')
  await page.run(`document.querySelector('.shelf-item').click()`)
  check('a book without its file asks for it on the reading page', await shows('.add-again'))

  await page.go(base)
  await page.run(`window.aiCalls = []; const before = window.fetch; window.fetch = (url, o) => { if (String(url).includes('/api/ai/')) aiCalls.push(url); return before(url, o) }`)
  await page.run(`document.querySelector('.classics button').click()`)
  check('a sample opens in one tap', await shows('.room canvas'))
  check('with its hard words already there', await page.until(`CSS.highlights.has('hard-words') && aiCalls.length === 0`))

  await page.go(`${base}privacy`)
  check('privacy policy page opens', await page.until(`document.querySelector('h1')?.textContent.includes('What we keep')`))

  await page.go(base)
  await page.click('Log out')
  check('log out returns to the visitor home', await page.until(`!!document.querySelector('a[href="/signup"]')`))
  check('no errors in the browser', page.errors.length === 0, page.errors.join(' | '))
} finally {
  chrome.kill()
  await server.close()
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
