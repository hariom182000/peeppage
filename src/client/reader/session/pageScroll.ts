// Mapping between scroll offsets and pages.

/** A page and how far down it the view starts (0..1). */
export type Position = { page: number; ratio: number }

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export const pageElement = (root: HTMLElement, page: number) =>
  root.querySelector<HTMLElement>(`[data-page="${page}"]`)

export function scrollToPosition(root: HTMLElement, { page, ratio }: Position) {
  const el = pageElement(root, page)
  if (el) root.scrollTop = el.offsetTop + ratio * el.offsetHeight
}

/** Page whose box covers content coordinate y. */
export function pageAt(root: HTMLElement, y: number): HTMLElement {
  const pages = root.querySelectorAll<HTMLElement>('[data-page]')
  let low = 0
  let high = pages.length - 1
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (pages[mid]!.offsetTop <= y) low = mid
    else high = mid - 1
  }
  return pages[low]!
}

export function currentPosition(root: HTMLElement): Position {
  const el = pageAt(root, root.scrollTop)
  return {
    page: Number(el.dataset.page),
    ratio: clamp((root.scrollTop - el.offsetTop) / el.offsetHeight, 0, 1),
  }
}
