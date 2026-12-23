import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Atmosphere } from './components/Atmosphere'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { site, ui } from './data/site'
import { getPoem } from './lib/book'
import { countView, notifyRead } from './lib/stats'
import { href, routeKey, useRoute, type Route } from './lib/router'
import { Home } from './pages/Home'
import { LastPage } from './pages/LastPage'
import { Letters } from './pages/Letters'
import { Library } from './pages/Library'
import { Mood } from './pages/Mood'
import { Reader } from './pages/Reader'

export default function App() {
  const route = useRoute()
  const [reading, setReading] = useState(false)
  const key = routeKey(route)
  const [prevKey, setPrevKey] = useState(key)
  const [turns, setTurns] = useState(0)
  if (prevKey !== key) {
    setPrevKey(key)
    setTurns((t) => t + 1)
  }
  const reduce = useReducedMotion()
  const poem = route.name === 'poem' ? getPoem(route.slug) : undefined

  useEffect(() => {
    if (route.name !== 'poem') setReading(false)
    document.title = poem ? `${poem.title} — ${site.title}` : titleFor(route)
  }, [route, poem])

  useEffect(() => {
    document.body.classList.toggle('reading', reading)
  }, [reading])

  // statistics, and a note to the poet's phone once someone has stayed with a poem
  useEffect(() => {
    countView(key === 'home' ? '/' : `/${location.hash.slice(1) || key}`, document.title)
    if (!poem) return
    const t = window.setTimeout(() => notifyRead(poem), 8000)
    return () => window.clearTimeout(t)
  }, [key, poem])

  const showChrome = route.name !== 'home' && !reading
  const showFooter = !['home', 'last'].includes(route.name) && route.name !== 'poem'

  return (
    <>
      <Atmosphere />
      <AnimatePresence>{showChrome && <motion.div key="nav" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}><Nav route={route} /></motion.div>}</AnimatePresence>

      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.div
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: reduce ? 0 : -8, transition: { duration: 0.45, ease: [0.4, 0, 1, 1] } }}
          transition={{ duration: 0.5 }}
          className="relative min-h-[100svh]"
        >
          {/* a sheet of paper turning away to show the new page */}
          {turns > 0 && !reduce && (
            <motion.div
              aria-hidden
              className="pointer-events-none fixed inset-0 z-[55] bg-paper"
              initial={{ x: '0%' }}
              animate={{ x: '-104%' }}
              transition={{ duration: 1.05, ease: [0.65, 0, 0.35, 1] }}
            >
              <div className="paper-texture !absolute" />
              <div className="absolute inset-y-0 -right-10 w-10 bg-gradient-to-r from-[rgba(60,45,30,0.16)] to-transparent" />
              <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[rgba(255,255,255,0.35)] to-transparent" />
            </motion.div>
          )}

          <Page route={route} reading={reading} setReading={setReading} />
          {showFooter && <Footer />}
        </motion.div>
      </AnimatePresence>
    </>
  )
}

function Page({ route, reading, setReading }: { route: Route; reading: boolean; setReading: (v: boolean) => void }) {
  switch (route.name) {
    case 'home': return <Home />
    case 'library': return <Library />
    case 'letters': return <Letters />
    case 'mood': return <Mood />
    case 'last': return <LastPage />
    case 'poem': {
      const p = getPoem(route.slug)
      return p ? <Reader poem={p} reading={reading} setReading={setReading} /> : <Missing />
    }
    default: return <Missing />
  }
}

function Missing() {
  return (
    <main className="relative z-10 grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <p className="label">{ui.missing.label}</p>
        <p className="mt-6 font-display text-[clamp(36px,5vw,64px)] font-light italic leading-tight">{ui.missing.title}</p>
        <p className="mt-3 font-hand text-2xl text-wine">{ui.missing.note}</p>
        <a href={href.library} className="label ink-link mt-12 inline-block min-h-[44px] text-ink">{ui.missing.back}</a>
      </div>
    </main>
  )
}

const titleFor = (r: Route) =>
  ({ home: site.title, library: `${ui.library.title} — ${site.title}`, letters: `${ui.letters.title.join(' ')} — ${site.title}`, mood: `${ui.mood.label} — ${site.title}`, last: `${ui.last.label} — ${site.title}` } as Record<string, string>)[r.name] ?? site.title
