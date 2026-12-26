import { Link } from '../router/Link.tsx'

export function NotFound() {
  return (
    <div className="wrap narrow content content-head">
      <h1>This page is missing.</h1>
      <p className="lede">The address may be mistyped, or the page has moved.</p>
      <p><Link className="btn btn-primary" href="/">Go to home</Link></p>
    </div>
  )
}
