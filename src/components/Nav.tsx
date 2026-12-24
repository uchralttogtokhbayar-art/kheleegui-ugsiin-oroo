import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { site, ui } from '../data/site'
import { href, type Route } from '../lib/router'
import { RandomLink } from './RandomLink'

const LINKS = [
  { to: href.home, label: ui.nav.room, match: 'home' },
  { to: href.library, label: ui.nav.index, match: 'library' },
  { to: href.films, label: ui.film.nav, match: 'films', special: true },
  { to: href.letters, label: ui.nav.letters, match: 'letters' },
  { to: href.mood, label: ui.nav.mood, match: 'mood' },
  { to: href.owner, label: ui.nav.owner, match: 'owner' },
] as const

export function Nav({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)

  // tuck the bar away while reading down; bring it back on the way up
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setHidden(y > 140 && y > last)
      last = y
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => setOpen(false), [route])

  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-40 transition-opacity duration-700 ${route.name === 'poem' ? 'opacity-40 hover:opacity-100 focus-within:opacity-100' : ''}`}
        animate={{ y: hidden && !open ? -90 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-paper via-paper/90 to-transparent" />
        <nav className="relative mx-auto flex max-w-[1320px] items-center justify-between gap-6 px-5 py-5 sm:px-8 lg:px-12" aria-label="Ном">
          <a href={href.home} className="group flex items-baseline gap-3" title={ui.nav.back}>
            <span className="whitespace-nowrap font-display text-[19px] italic leading-none text-ink">{site.title}</span>
            <span className="meta hidden text-[11px] opacity-0 transition-opacity duration-500 group-hover:opacity-100 xl:inline">← {ui.nav.back}</span>
          </a>

          <ul className="hidden items-center gap-5 xl:flex 2xl:gap-7">
            {LINKS.map((l) => (
              <li key={l.to}>
                <a href={l.to} className={`label ink-link flex items-center gap-1.5 whitespace-nowrap hover:text-ink ${'special' in l ? 'text-wine' : ''}`} aria-current={route.name === l.match ? 'page' : undefined}>
                  {'special' in l && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-wine" aria-hidden />}
                  {l.label}
                </a>
              </li>
            ))}
            <li className="border-l border-ink/15 pl-7">
              <RandomLink className="whitespace-nowrap font-hand text-[19px] leading-none text-wine hover:text-ink" short />
            </li>
          </ul>

          <button className="label -mr-2 min-h-[44px] px-2 text-ink xl:hidden" onClick={() => setOpen(true)} aria-expanded={open}>
            {ui.nav.contents}
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper px-6 pb-10 pt-5 xl:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
            role="dialog"
            aria-label={ui.nav.contents}
          >
            <div className="paper-texture !absolute" aria-hidden />
            <div className="relative flex items-center justify-between">
              <span className="label">{ui.nav.contents}</span>
              <button className="label -mr-2 min-h-[44px] px-2 text-ink" onClick={() => setOpen(false)}>
                {ui.nav.close}
              </button>
            </div>
            <ol className="relative mt-14 space-y-5">
              {[...LINKS, { to: href.last, label: ui.nav.last, match: 'last' }].map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.8 }}>
                  <a href={l.to} className={`flex items-baseline gap-4 font-display text-[clamp(30px,8vw,40px)] font-light ${'special' in l ? 'italic text-wine' : ''}`}>
                    <span className="meta w-6">{String(i + 1).padStart(2, '0')}</span>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ol>
            <div className="relative mt-auto">
              <div className="hairline mb-6" />
              <RandomLink className="font-hand text-2xl text-wine" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
