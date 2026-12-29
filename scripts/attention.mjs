// Checks the attention rules with made-up frames, so no camera is needed.
import assert from 'node:assert/strict'
import { createTracker } from '../src/client/reader/session/tracker.ts'
import { countSweeps } from '../src/client/reader/gaze/sweep.ts'
import { createPageQueue } from '../src/client/companion/prefetch/pageQueue.ts'
import { createLane } from '../src/client/companion/prefetch/lane.ts'
import { hold, place } from '../src/client/companion/place.ts'
import { refusal } from '../src/shared/guard.ts'
import { denseMinutes, readNeedMs, nextStep, stillDue, stillWait } from '../src/client/companion/schedule.ts'
import { createVitals } from '../src/client/reader/session/vitals.ts'
import { alarm, struggling, stuckAfter } from '../src/shared/attention.ts'

console.info = () => {}
const open = { eyes: 0.25, mouth: 0.02, yaw: 0.5, pitch: 0.55 }

/** Plays [face, seconds] pairs after 30 attentive seconds and returns the verdict. */
function after(...scenes) {
  const vitals = createVitals()
  for (const [face, seconds] of [[open, 30], ...scenes]) {
    for (let i = 0; i < seconds * 2; i++) vitals.update(face, 500)
  }
  return alarm(vitals.sample())
}

// Time on a paragraph adds up even when the gaze wanders off and back.
const tracker = createTracker()
const paragraph = (index) => ({ dt: 500, block: { page: 1, index }, active: true, offPage: false })
for (let i = 0; i < 6; i++) {
  for (let j = 0; j < 8; j++) tracker.update(paragraph(0))
  for (let j = 0; j < 3; j++) tracker.update(paragraph(1))
}
for (let j = 0; j < 4; j++) tracker.update(paragraph(0)) // back on it when we look
const text = 'A short but dense paragraph about epistemology and its discontents, read slowly.'
const glasses = { ...open, eyes: 0.22 }
const half = { ...open, eyes: 0.13 }

const signals = { dwellMs: 18_000, lookAwayMs: 0, regressions: 0, eyesClosedMs: 0, headAwayMs: 0, outOfViewMs: 0,
  yawns: 0, eyesClosedShare: 0, usualMsPerWord: 0, source: 'gaze' }
const moment = { now: 100_000, text: text.repeat(3), snapshotAt: 100_000, visible: true, paused: false,
  unavailable: false, checkinActive: false, cooldownUntil: 0, lastInterruptAt: 0, signals, screenWords: 0, ignoresHelp: false }
const step = (changes) => nextStep({ ...moment, ...changes })?.reason ?? null

// Ten seconds of gaze at 20 points a second over a 600px column.
const gaze = (x) => Array.from({ length: 200 }, (_, i) => ({ x: x(i * 50), y: 300, t: i * 50 }))
const reading = gaze((t) => 100 + ((t % 3000) / 3000) * 600)
const staring = gaze((t) => 400 + 40 * Math.sin(t / 90))

const para = { left: 420, top: 150, right: 890, bottom: 240 }
const wide = place(para, 1104, 300, { width: 1440, height: 800 })
const phone = place({ left: 20, top: 150, right: 360, bottom: 240 }, 370, 300, { width: 380, height: 800 })

const scrolled = hold(wide, place({ ...para, top: 40, bottom: 130 }, 1104, 300, { width: 1440, height: 800 }))

const queue = createPageQueue()
queue.focus(10)
for (const page of [9, 12, 10, 11]) queue.add(page, page)
const order = [queue.next(), queue.next(), queue.next(), queue.next()].join()
queue.add(12, 12)
queue.focus(40)
const afterJump = queue.next()

/** A lane over a fake feature, walked onto page 1. Returns the pages fetched, in order. */
async function lane({ ahead = 3, fails = 0, paused = false } = {}) {
  const asked = []
  const state = { paused, unavailable: false }
  const feature = {
    kind: 'test', ahead, atOnce: 1, use: () => {},
    fetch: async ([page]) => {
      asked.push(page)
      if (fails-- > 0) throw new Error('down')
      return [page]
    },
  }
  const made = createLane({ store: { get: () => state }, switchedOff: () => false }, feature, 1)
  const walk = () => [1, 2, 3, 4].forEach((page) => made.note({ docId: 'd', page, current: 1, paragraphs: [`${page}`] }))
  const settle = () => new Promise((done) => setTimeout(done, 20))
  walk()
  await settle()
  const before = asked.join()
  walk()
  await settle()
  state.paused = false
  made.resume()
  await settle()
  return { before, after: asked.join() }
}

const hundred = 'word '.repeat(100)

const cases = {
  'a dense page warns how long it takes': [denseMinutes(['word '.repeat(400)], 0.9), 3],
  'an easy page says nothing': [denseMinutes(['word '.repeat(400)], 0.3), 0],
  'every page in the window is fetched once, nearest first': [(await lane()).after, '1,2,3,4'],
  'a feature looks only as far as it says': [(await lane({ ahead: 1 })).after, '1,2'],
  'a paused reader costs nothing': [(await lane({ paused: true })).before, ''],
  'and gets the window on resume': [(await lane({ paused: true })).after, '1,2,3,4'],
  'a page that keeps failing is given up on': [(await lane({ ahead: 0, fails: 9 })).after, '1,1,1'],
  'a hard page needs longer to count as read': [readNeedMs(300, 0, 0.9) > readNeedMs(300, 0, 0.1), true],
  'a page with little on it still needs a moment': [readNeedMs(5, 0, undefined), 6_000],
  'words load nearest first, ahead before behind': [order, '10,11,12,9'],
  'pages left behind by a jump are dropped': [afterJump, undefined],
  'ask refuses to spoil': [refusal('So what happens next?'), 'later'],
  'ask refuses to summarise': [refusal('summarise this chapter'), 'summary'],
  'ask still explains how things work': [refusal('what happens if the maxim contradicts itself?'), undefined],
  'scrolling moves the arrow tip only': [
    `${scrolled.top},${scrolled.arrow.from}` === `${wide.top},${wide.arrow.from}` && scrolled.arrow.to[1] < wide.arrow.to[1], true],
  'a card sits beside its text, not over it': [wide.left > para.right, true],
  'and stays on screen': [wide.left + wide.width <= 1440, true],
  'on a narrow screen it goes below': [phone.top > 240, true],
  'eyes crossing lines look like reading': [countSweeps(reading, 600) >= 2, true],
  'a stare does not': [countSweeps(staring, 600), 0],
  'a still page is asked about after "stuck?" would be': [stillWait(300, 0, false) > stuckAfter(300, 0, 1), true],
  'reading eyes delay the nudge': [stillDue(100_000, 90_000, 3), false],
  'but cannot mute it': [stillDue(180_000, 90_000, 3), true],
  'a hard text is given longer than an easy one': [stuckAfter(100, 0, 0.9) > stuckAfter(100, 0, 0.1), true],
  'reading, thinking and a pause come first': [stuckAfter(100, 0, 0.5), 65_000],
  'a long stay on a paragraph is noticed': [step({ signals: { ...signals, dwellMs: 90_000 } }), 'struggling'],
  'without a camera the whole screen is given time': [step({ screenWords: 300, signals: { ...signals, source: 'scroll', dwellMs: 90_000 } }), null],
  'yawning skips the long cooldown': [step({ cooldownUntil: 200_000, signals: { ...signals, yawns: 2 } }), 'yawning'],
  'closed eyes are called out, not questioned': [step({ signals: { ...signals, eyesClosedMs: 5000 } }), null],
  'nothing right after an interruption': [step({ hard: 0.9, lastInterruptAt: 90_000 }), null],
  'going back again and again counts as stuck': [struggling({ dwellMs: 40_000, regressions: 3 }, hundred), true],
  'a paragraph read at a normal pace': [struggling({ dwellMs: 8000, regressions: 0 }, text), false],
  'eyes shut but not fully, with glasses': [after([glasses, 1], [{ ...open, eyes: 0.14 }, 5]), 'eyes closed'],
  'closed eyes that flicker': [after(...Array(4).fill([[half, 1.5], [open, 1]]).flat()), 'eyes closed'],
  'reading normally': [after(), null],
  'blinking': [after([{ ...open, eyes: 0.05 }, 0.5], [open, 5]), null],
  'eyes closed': [after([{ ...open, eyes: 0.05 }, 5]), 'eyes closed'],
  'eyes reopened moments ago': [after([{ ...open, eyes: 0.05 }, 6], [open, 4]), 'eyes closed'],
  'head turned': [after([{ ...open, yaw: 0.8 }, 11]), 'head turned away'],
  'a full turn is noticed in seconds': [after([{ ...open, yaw: 0.8 }, 3.5]), 'head turned away'],
  'a slight turn is given longer': [after([{ ...open, yaw: open.yaw + 0.25 }, 3.5]), null],
  'brief glance aside': [after([{ ...open, yaw: 0.8 }, 2], [open, 15]), null],
  'out of view': [after([null, 11]), 'out of view'],
  'left the desk': [after([null, 150]), null],
  'camera cannot say': [after([undefined, 30]), null],
  'one yawn': [after([{ ...open, mouth: 0.7 }, 3], [open, 5]), null],
  'two yawns': [after([{ ...open, mouth: 0.7 }, 3], [open, 20], [{ ...open, mouth: 0.7 }, 3]), 'yawning'],
  'heavy eyelids': [after(...Array(12).fill([[{ ...open, eyes: 0.1 }, 1.5], [open, 3]]).flat()), 'drowsy'],
}

let failed = 0
for (const [name, [got, expected]] of Object.entries(cases)) {
  try {
    assert.equal(got, expected)
    console.log(`pass  ${name}`)
  } catch {
    console.log(`FAIL  ${name}: expected ${expected}, got ${got}`)
    failed++
  }
}
process.exit(failed ? 1 : 0)
