import { ClassicArt } from './ClassicArt.tsx'
import { CLASSICS, webCopy } from './classics.ts'

export function Classics() {
  return (
    <section className="band" id="classics" aria-labelledby="classics-title">
      <div className="wrap classics-body">
        <h2 id="classics-title">Start with a classic</h2>
        <p className="band-lede">Free from Project Gutenberg. Open one, choose Print, then Save as PDF, and add it to PeepPage.</p>
        <ul className="classics">
          {CLASSICS.map(({ title, author, tone, art, gutenberg }) => (
            <li key={title}>
              <a href={webCopy(gutenberg)} target="_blank" rel="noreferrer">
                <span className={`classic classic-${tone}`}>
                  <strong>{title}</strong>
                  <ClassicArt name={art} />
                  <small>{author}</small>
                </span>
                <span className="classic-get">Open free copy</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
