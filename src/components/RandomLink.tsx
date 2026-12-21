import { site, ui } from '../data/site'
import { randomPoem } from '../lib/book'
import { go, href, parse } from '../lib/router'

/** Opens a random poem — never the one you are already reading. */
export function RandomLink({ className = '', short = false }: { className?: string; short?: boolean }) {
  const open = () => {
    const r = parse(location.hash)
    go(href.poem(randomPoem(r.name === 'poem' ? r.slug : undefined).slug))
  }
  return (
    <button type="button" onClick={open} className={`text-left transition-colors duration-500 ${className}`} title={site.randomLabel}>
      {short ? ui.nav.random : site.randomLabel}
    </button>
  )
}
