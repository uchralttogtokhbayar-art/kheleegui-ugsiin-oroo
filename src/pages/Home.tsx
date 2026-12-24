import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Reveal } from '../components/Atmosphere'
import { RandomLink } from '../components/RandomLink'
import { Room } from '../components/Room'
import { site, ui } from '../data/site'
import { films, poems } from '../lib/book'
import { filmInfo } from '../components/FilmPoster'
import { go, href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const

function usePortrait() {
  const q = '(max-aspect-ratio: 1/1)'
  const [p, setP] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setP(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return p
}

export function Home() {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 30, damping: 20 })
  const my = useSpring(rawY, { stiffness: 30, damping: 20 })
  const portrait = usePortrait()
  const reduce = useReducedMotion()
  const light = useRef<HTMLDivElement>(null)
  const [entering, setEntering] = useState(false)

  // the visitor's cursor is a small, dim light moving through the room
  useEffect(() => {
    const on = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1)
      rawY.set((e.clientY / window.innerHeight) * 2 - 1)
      if (light.current && e.pointerType === 'mouse') light.current.style.background = `radial-gradient(circle 280px at ${e.clientX}px ${e.clientY}px, rgba(242,194,123,0.07), transparent 70%)`
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [rawX, rawY])

  const enter = (e: React.MouseEvent) => {
    e.preventDefault()
    if (reduce) return go(href.library)
    setEntering(true)
    window.setTimeout(() => go(href.library), 900)
  }

  return (
    <main className="relative z-10 h-[100svh] min-h-[560px] overflow-hidden bg-paper-deep">
      {/* the room fades up out of the dark */}
      <motion.div className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: entering ? 1.08 : 1 }} transition={{ duration: entering ? 1 : 3.2, ease }}>
        <Room mx={mx} my={my} portrait={portrait} />
      </motion.div>
      <div ref={light} className="pointer-events-none absolute inset-0 mix-blend-screen" aria-hidden />
      {/* keep the words legible over the picture on narrow screens */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-paper-deep/85 via-transparent to-paper-deep/90 lg:bg-gradient-to-r lg:from-paper-deep/90 lg:via-paper-deep/30 lg:to-transparent" aria-hidden />
      <motion.div className="pointer-events-none absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: entering ? 1 : 0 }} transition={{ duration: 0.9 }} aria-hidden />

      <div className="pointer-events-none relative flex h-full flex-col px-5 pb-20 pt-6 sm:px-8 lg:px-12 lg:pb-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <Reveal delay={0.6} y={0} className="flex items-start justify-between">
          <span className="meta">{site.collection}</span>
          <span className="meta text-right">
            {site.year}
            <br />
            <span className="text-ink/40">{ui.poemsCount(poems.length)}</span>
          </span>
        </Reveal>

        <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between lg:justify-center">
          <div className="mt-8 lg:mt-0 lg:max-w-[46%]">
            <h1 className="font-display font-light leading-[0.88] tracking-[-0.02em] text-ink" style={{ fontSize: 'clamp(52px, 8.6vw, 140px)' }} aria-label={site.title}>
              {site.titleLines.map((w, i) => (
                <span key={w} className="block overflow-hidden pb-[0.06em]" aria-hidden>
                  <motion.span className={`block ${i === 1 ? 'pl-[0.9em] italic text-ink/85' : ''}`} initial={{ y: '105%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} transition={{ duration: 1.8, delay: 1.2 + i * 0.35, ease }}>
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>
            <Reveal delay={2.8} className="mt-7 flex items-start gap-5 sm:pl-[0.4em]">
              <span className="mt-[0.75em] hidden h-px w-14 shrink-0 bg-wine-deep sm:block" />
              <p className="max-w-[24ch] text-balance font-display text-[clamp(20px,1.9vw,26px)] italic leading-snug text-ink/70">{site.subtitle}</p>
            </Reveal>
          </div>

          <Reveal delay={3.6} y={0} className="flex flex-wrap items-end gap-x-10 gap-y-5 lg:mt-14">
            <a href={href.library} onClick={enter} className="group flex items-center gap-5 py-3">
              <span className="relative block h-px w-14 overflow-hidden bg-ink/30 transition-all duration-[900ms] ease-out group-hover:w-28">
                <span className="absolute inset-0 -translate-x-full bg-wine transition-transform duration-[900ms] ease-out group-hover:translate-x-0" />
              </span>
              <span className="font-sans text-[12px] uppercase tracking-[0.32em] text-ink transition-colors duration-500 group-hover:text-wine">{ui.home.enter}</span>
            </a>
            <p className="flex flex-wrap items-baseline gap-x-3 text-ink/60">
              <span className="label">{ui.home.orAnywhere}</span>
              <RandomLink className="font-hand text-[21px] text-wine hover:text-ink" />
            </p>
            {films[0] && (
              <a href={href.film(films[0].film!)} className="group flex w-full max-w-[380px] items-center gap-4 border border-wine/40 bg-paper-deep/70 p-2 pr-5 backdrop-blur-[2px] transition-colors duration-500 hover:border-wine sm:w-auto">
                <span className="relative block h-14 w-24 shrink-0 overflow-hidden bg-black">
                  <img src={`kino/${films[0].film}/poster.webp`} alt="" className="h-full w-full object-cover opacity-80 transition-transform duration-1000 group-hover:scale-110" />
                  <span className="absolute inset-0 grid place-items-center" aria-hidden>
                    <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-ink"><path d="M7 4.5v15l12-7.5z" /></svg>
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.24em] text-wine">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-wine" aria-hidden />
                    {ui.film.homeLabel}
                  </span>
                  <span className="mt-1 block truncate font-display text-[20px] italic leading-tight text-ink">{filmInfo(films[0]).title}</span>
                </span>
              </a>
            )}
          </Reveal>
        </div>
      </div>
    </main>
  )
}
