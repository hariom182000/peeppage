// Liquid glass: what is behind the surface bends at its rounded rim, as through a lens. The bending is
// an SVG displacement map drawn to the surface's size. Only Chromium can use one behind an element; other
// browsers keep the plain frost from glass.css.
import { useLayoutEffect, type RefObject } from 'react'

const RIM = 28 // px of bending edge
const chromium = 'userAgentData' in navigator
const NS = 'http://www.w3.org/2000/svg'

/** A map where red and green say how far to shift sideways and down; grey means not at all. */
function lensMap(width: number, height: number, radius: number) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const context = canvas.getContext('2d')!
  const image = context.createImageData(width, height)
  const r = Math.min(radius, width / 2, height / 2)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Distance inside the rounded rectangle, and the direction of its nearest edge.
      const dx = Math.max(r - x, 0) || -Math.max(x - (width - r), 0)
      const dy = Math.max(r - y, 0) || -Math.max(y - (height - r), 0)
      const corner = Math.hypot(dx, dy)
      const toSide = Math.min(x, width - x)
      const toTop = Math.min(y, height - y)
      const depth = dx && dy ? r - corner : Math.min(toSide, toTop)
      const pull = Math.max(0, 1 - depth / RIM) ** 2
      const [nx, ny] = dx && dy ? [dx / corner, dy / corner] : toSide < toTop ? [x < width / 2 ? 1 : -1, 0] : [0, y < height / 2 ? 1 : -1]
      image.data.set([128 + nx * pull * 127, 128 + ny * pull * 127, 128, 255], (y * width + x) * 4)
    }
  }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

export function useLens(surface: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = surface.current
    if (!el || !chromium) return
    const id = `lens-${crypto.randomUUID()}`
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', '0')
    svg.setAttribute('height', '0')
    svg.style.position = 'fixed'
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage result="map" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="map" scale="60" xChannelSelector="R" yChannelSelector="G"/></filter>`
    document.body.append(svg)
    const image = svg.querySelector('feImage')!
    const resize = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = el
      if (!width || !height) return
      image.setAttribute('href', lensMap(width, height, parseFloat(getComputedStyle(el).borderTopLeftRadius)))
      image.setAttribute('width', String(width))
      image.setAttribute('height', String(height))
      el.style.backdropFilter = `url(#${id}) blur(5px) saturate(1.9) brightness(1.05)`
    })
    resize.observe(el)
    return () => {
      resize.disconnect()
      svg.remove()
    }
  }, [surface])
}
