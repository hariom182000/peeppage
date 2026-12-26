import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { navigate, usePath } from './path.ts'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

/** A real link that changes page without a reload; marks itself when it points here. */
export function Link({ href, onClick, ...rest }: Props) {
  const path = usePath()

  function follow(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (event.defaultPrevented || event.button !== 0 || modified) return
    event.preventDefault()
    navigate(href)
  }

  return <a {...rest} href={href} aria-current={path === href ? 'page' : undefined} onClick={follow} />
}
