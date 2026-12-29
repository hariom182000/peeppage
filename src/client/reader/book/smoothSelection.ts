// The text layer is loose spans, so a drag that leaves the words would jump to the end of the page.
// As pdf.js's viewer does, a blank element spreads under the spans while selecting and catches the pointer.
const layers = new Map<HTMLElement, HTMLElement>() // text layer → its blank element
let watching: AbortController | null = null

function rest(end: HTMLElement, layer: HTMLElement) {
  layer.append(end)
  end.style.width = end.style.height = ''
  layer.classList.remove('selecting')
}

// The blank element is kept right beside the end being dragged, so a pointer on it selects no further.
function follow(selection: Selection) {
  const range = selection.getRangeAt(0)
  const { focusNode, focusOffset } = selection
  const backwards = focusNode === range.startContainer && focusOffset === range.startOffset
  let moving = focusNode instanceof Element ? focusNode : (focusNode?.parentElement ?? null)
  if (!backwards && focusOffset === 0) {
    while (moving && !moving.previousSibling) moving = moving.parentElement
    moving = moving?.previousElementSibling ?? null
  }
  const layer = moving?.closest<HTMLElement>('.textLayer')
  const end = layer && layers.get(layer)
  if (!moving || !layer || !end || moving === layer || moving === end) return
  end.style.width = layer.style.width
  end.style.height = layer.style.height
  moving.parentElement!.insertBefore(end, backwards ? moving : moving.nextSibling)
}

function watch() {
  watching = new AbortController()
  const { signal } = watching
  const release = () => layers.forEach(rest)
  document.addEventListener('pointerup', release, { signal })
  addEventListener('blur', release, { signal })
  document.addEventListener(
    'selectionchange',
    () => {
      const selection = getSelection()
      if (!selection?.rangeCount || selection.isCollapsed) return
      const range = selection.getRangeAt(0)
      for (const layer of layers.keys()) layer.classList.toggle('selecting', range.intersectsNode(layer))
      follow(selection)
    },
    { signal },
  )
}

/** Call once a text layer is drawn; the returned function forgets it. */
export function smoothSelection(layer: HTMLElement) {
  const end = document.createElement('div')
  end.className = 'endOfContent'
  layer.append(end)
  layers.set(layer, end)
  const press = (event: MouseEvent) => event.target !== layer && layer.classList.add('selecting')
  layer.addEventListener('mousedown', press)
  if (!watching) watch()
  return () => {
    layer.removeEventListener('mousedown', press)
    layers.delete(layer)
    if (layers.size) return
    watching?.abort()
    watching = null
  }
}
