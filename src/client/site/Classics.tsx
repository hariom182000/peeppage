// One tap to a short sample read. Reading needs an account, so visitors are sent to make one first.
import { navigate } from '../router/path.ts'
import { readPath, SAMPLES } from '../samples/samples.ts'
import { ClassicArt } from './ClassicArt.tsx'

export function Classics({ signedIn }: { signedIn: boolean }) {
  const open = (path: string) => navigate(signedIn ? path : `/signup?next=${encodeURIComponent(path)}`)
  return (
    <section className="band" id="classics" aria-labelledby="classics-title">
      <div className="wrap classics-body">
        <h2 id="classics-title">Try a ten-minute read</h2>
        <p className="band-lede">
          {signedIn ? 'One tap opens it, with the hard words already explained.' : 'Create a free account, and one tap opens it.'}
        </p>
        <ul className="classics">
          {SAMPLES.map((sample) => (
            <li key={sample.slug}>
              <button onClick={() => open(readPath(sample))}>
                <span className={`classic classic-${sample.tone}`}>
                  <strong>{sample.title}</strong>
                  <ClassicArt name={sample.art} />
                  <small>{sample.author}</small>
                </span>
                <span className="classic-part">{sample.part}</span>
                <span className="btn btn-quiet">Read now</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
