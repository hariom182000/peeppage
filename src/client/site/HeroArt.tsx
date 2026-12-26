const LINES = [92, 100, 86, 96, 74, 100, 90, 64]

/** Decorative: a page being read, with a gaze moving along it and a note in the margin. */
export function HeroArt() {
  return (
    <div className="art" aria-hidden="true">
      <div className="art-page">
        <p>Chapter four</p>
        {LINES.map((width, i) => <i key={i} style={{ width: `${width}%` }} />)}
        <span className="art-gaze" />
      </div>
      <div className="art-note">
        <strong>Stuck on this line?</strong>
        Tap for the meaning of the word.
      </div>
    </div>
  )
}
