import { Floaters } from './art/Floaters.tsx'
import { DataPanel } from './DataPanel.tsx'
import { useReveal } from './useReveal.ts'

const STEPS = [
  ['Add a PDF', 'It opens straight away and is kept in your browser. The file is never uploaded.'],
  [
    'Allow the camera and calibrate',
    'Look at nine dots and click each three times. Eye tracking runs inside your browser. You can skip the camera.',
  ],
  ['Read', 'PeepPage follows your place in the text and keeps quiet while you are flowing.'],
  [
    'Get help when you stall',
    'Linger on a hard paragraph or drift away and a spoken check-in, or a word in the margin, brings you back.',
  ],
]

export function HowItWorks() {
  const steps = useReveal<HTMLOListElement>()
  return (
    <section className="band band-tint how scene" id="how" aria-labelledby="how-title">
      <Floaters scene="how" />
      <div className="wrap how-body">
        <p className="eyebrow">How it works</p>
        <h2 id="how-title">Your PDF and your camera <em>never leave your device.</em></h2>
        <p className="band-lede">
          Eye tracking happens in your browser. Here is each step, and exactly what is sent when you get help.
        </p>
        <ol ref={steps} className="steps">
          {STEPS.map(([title, text]) => (
            <li key={title} className="note-card">
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <DataPanel />
      </div>
    </section>
  )
}
