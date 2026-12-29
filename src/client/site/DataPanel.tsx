import { Link } from '../router/Link.tsx'

const STAYS = [
  'Your PDF file',
  'Camera video',
  'Eye tracking calibration, forgotten when you reload or sign out',
]
const SENT = [
  [
    'For AI help, via our server to Sarvam AI',
    'The paragraphs of the page you open, text up to your current page (never later ones), and a voice reply if you record one. PeepPage does not store the page text or voice.',
  ],
  [
    'Stored in your account',
    "Reading history, unless you switch it off; name, email, phone, age and chosen language; each book's title, page count and file fingerprint; your place, reading time and when you last read; your questions, their answers and your notes.",
  ],
]

export function DataPanel() {
  return (
    <div className="data">
      <article className="data-col data-stays">
        <h3>Stays on your device</h3>
        <ul>{STAYS.map((item) => <li key={item}>{item}</li>)}</ul>
      </article>
      <article className="data-col">
        <h3>What is sent, and where</h3>
        <dl>
          {SENT.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p><Link href="/faq">Read the details in the FAQ.</Link></p>
      </article>
    </div>
  )
}
