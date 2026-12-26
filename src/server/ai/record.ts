/** Treats any non-object as empty, so untrusted JSON can be destructured safely. */
export const record = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {}
