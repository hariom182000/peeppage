/** One line per event, easy to search. Never pass book text, transcripts, audio or keys. */
export function log(event: string, fields: Record<string, unknown> = {}) {
  console.log(`[${event}] ${JSON.stringify(fields)}`)
}
