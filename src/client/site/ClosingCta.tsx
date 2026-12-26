import { Floaters } from './art/Floaters.tsx'
import { Link } from '../router/Link.tsx'

export function ClosingCta() {
  return (
    <section className="closing scene" aria-labelledby="closing-title">
      <Floaters scene="closing" />
      <div className="wrap">
        <h2 id="closing-title">Bring the thing you keep meaning to finish.</h2>
        <Link className="btn btn-primary btn-large" href="/signup">Create your account</Link>
      </div>
    </section>
  )
}
