/**
 * Something worth having for a page before the reader needs it. To add one: write a PageFeature and give
 * it a lane in the controller. Prefetch only what is cheap and nearly always used.
 * If it comes from the same model and the same page as the notes, add a field to the notes instead.
 */
export type PageFeature<T> = {
  kind: string // its name in the page cache
  ahead: number // pages beyond the one in view, at most PAGES_AHEAD
  atOnce: number // its own requests in flight, so a slow feature never holds up another
  fetch: (paragraphs: string[]) => Promise<T | null> // null: nothing worth keeping
  use: (pageKey: string, found: T, paragraphs: string[]) => void // the key is docId:page
}
