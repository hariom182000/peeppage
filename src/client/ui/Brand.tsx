/** The PeepPage mark: an eye peeping out of a dog-eared page. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 2h18l10 10v22a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="var(--primary)" />
      <path d="M26 2v7a3 3 0 0 0 3 3h7z" fill="var(--tertiary)" />
      <path d="M8 24q12-13 24 0q-12 13-24 0z" fill="#fffdf9" />
      <circle cx="20" cy="24" r="4.5" fill="#1f2328" />
      <circle cx="21.6" cy="22.4" r="1.4" fill="#fffdf9" />
    </svg>
  )
}

export function Brand() {
  return (
    <span className="brand">
      <Mark />
      <span>Peep<em>Page</em></span>
    </span>
  )
}
