import { Mark } from './Brand.tsx'

export function Waiting() {
  return (
    <div className="auth-wait" role="status">
      <Mark size={56} />
      <span>Opening PeepPage…</span>
    </div>
  )
}

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="auth-wait">
      <Mark size={56} />
      <p role="alert">We couldn't load your session.</p>
      <button className="btn btn-primary" onClick={onRetry}>Try again</button>
    </div>
  )
}
