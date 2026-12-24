import { useEffect, useState } from 'react'

// A tiny hash router. Addresses look like #library, #letters, #mood,
// #last-page and #poem-<slug>; an empty hash is the opening screen.
// Plain hashes work on any static host and inside sandboxed previews.

export type Route =
  | { name: 'home' }
  | { name: 'library' }
  | { name: 'letters' }
  | { name: 'mood' }
  | { name: 'last' }
  | { name: 'poem'; slug: string }
  | { name: 'secret' }
  | { name: 'owner' }
  | { name: 'films' }
  | { name: 'missing' }

export const parse = (hash: string): Route => {
  const h = decodeURIComponent(hash.replace(/^#\/?/, ''))
  if (!h || h === 'home') return { name: 'home' }
  if (h === 'library' || h === 'index') return { name: 'library' }
  if (h === 'letters') return { name: 'letters' }
  if (h === 'mood') return { name: 'mood' }
  if (h === 'last-page') return { name: 'last' }
  if (h === 'uldsen') return { name: 'secret' }
  if (h === 'ezen') return { name: 'owner' }
  if (h === 'kino') return { name: 'films' }
  if (h.startsWith('poem-')) return { name: 'poem', slug: h.slice(5) }
  return { name: 'missing' }
}

export const href = {
  home: '#',
  library: '#library',
  letters: '#letters',
  mood: '#mood',
  last: '#last-page',
  secret: '#uldsen',
  owner: '#ezen',
  films: '#kino',
  film: (name: string) => `kino/${name}/`,
  poem: (slug: string) => `#poem-${slug}`,
}

export const go = (to: string) => {
  if (to === '#') {
    // clear the hash without leaving a lone "#" in the address bar
    history.pushState(null, '', location.pathname + location.search)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    location.hash = to
  }
}

export const routeKey = (r: Route) => (r.name === 'poem' ? `poem-${r.slug}` : r.name)

export const useRoute = () => {
  const [route, setRoute] = useState<Route>(() => parse(location.hash))
  useEffect(() => {
    const on = () => setRoute(parse(location.hash))
    window.addEventListener('hashchange', on)
    window.addEventListener('popstate', on)
    return () => {
      window.removeEventListener('hashchange', on)
      window.removeEventListener('popstate', on)
    }
  }, [])
  return route
}
