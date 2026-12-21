import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { HandArrow, Reveal } from '../components/Atmosphere'
import { RandomLink } from '../components/RandomLink'
import { RoomPhotograph } from '../components/RoomPhotograph'
import { site, ui } from '../data/site'
import { poems } from '../lib/book'
import { href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 40, damping: 18 })
  const my = useSpring(rawY, { stiffness: 40, damping: 18 })
  const printX = useTransform(mx, (v) => v * -8)
  const printY = useTransform(my, (v) => v * -6)
  const titleX = useTransform(mx, (v) => v * 4)

  useEffect(() => {
    const on = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1)
      rawY.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [rawX, rawY])

  return (
    <main className="relative z-10 flex min-h-[100svh] flex-col px-5 pb-8 pt-6 sm:px-8 lg:px-12">
      {/* corners of the title page */}
      <Reveal delay={0.3} y={0} className="flex items-start justify-between">
        <span className="meta">{site.collection}</span>
        <span className="meta text-right">
          {site.year}
          <br />
          <span className="text-ink/40">{ui.poemsCount(poems.length)}</span>
        </span>
      </Reveal>

      <div className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-y-8 py-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:gap-x-16 lg:py-6">
        {/* title */}
        <motion.div style={{ x: titleX }} className="relative">
          <h1 className="font-display font-light leading-[0.88] tracking-[-0.02em] text-ink" style={{ fontSize: 'clamp(54px, 9.4vw, 156px)' }} aria-label={site.title}>
            {site.titleLines.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.06em]" aria-hidden>
                <motion.span
                  className={`block ${i === 1 ? 'pl-[0.9em] italic text-ink/90' : ''} ${i === 2 ? 'whitespace-nowrap' : ''}`}
                  initial={{ y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 1.8, delay: 0.6 + i * 0.35, ease }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <Reveal delay={2.2} className="mt-8 flex items-start gap-5 sm:mt-10 sm:pl-[0.4em]">
            <span className="mt-[0.7em] hidden h-px w-14 shrink-0 bg-wine/60 sm:block" />
            <p className="max-w-[24ch] text-balance font-display text-[clamp(21px,2vw,27px)] italic leading-snug text-olive">{site.subtitle}</p>
          </Reveal>
        </motion.div>

        {/* the photograph */}
        <div className="relative ml-auto mr-[3%] w-[50%] max-w-[440px] sm:mr-[8%] sm:w-[46%] lg:mx-0 lg:w-full lg:justify-self-end">
          <motion.figure
            style={{ x: printX, y: printY }}
            initial={{ opacity: 0, rotate: 0, scale: 1.02, filter: 'brightness(2.2) contrast(0.4) sepia(0.6)' }}
            animate={{ opacity: 1, rotate: -1.6, scale: 1, filter: 'brightness(1) contrast(1) sepia(0)' }}
            transition={{ duration: 3.2, delay: 1.1, ease }}
            className="relative"
          >
            <div className="print-edge bg-[#f3eee4] p-[3.2%] pb-[11%]">
              <div className="aspect-[600/760] overflow-hidden bg-ink">
                <RoomPhotograph mx={mx} my={my} />
              </div>
              <figcaption className="absolute bottom-[3.4%] left-[3.6%] font-hand text-[clamp(12px,1.5vw,20px)] text-ink/70">{ui.home.caption}</figcaption>
              <span className="meta absolute bottom-[4.2%] right-[3.6%] hidden sm:inline text-[10px] text-ink/40">{ui.home.fig}</span>
            </div>
            {/* tape */}
            <span className="absolute -top-3 left-[18%] h-7 w-20 -rotate-6 bg-[#e8dcc3]/80 shadow-sm mix-blend-multiply" aria-hidden />
            <span className="absolute -top-2 right-[14%] h-7 w-16 rotate-[8deg] bg-[#e8dcc3]/80 shadow-sm mix-blend-multiply" aria-hidden />
          </motion.figure>

          {/* the handwritten note */}
          <Reveal delay={3.4} duration={2} className="absolute bottom-[16%] right-full mr-2 flex w-max items-start gap-1 text-wine sm:mr-4">
            <p className="whitespace-pre-line text-right font-hand text-[clamp(16px,1.7vw,24px)] leading-[1.05] -rotate-3">{site.annotation}</p>
            <HandArrow className="mt-3 h-4 w-7 shrink-0 text-wine/70 sm:h-6 sm:w-12" />
          </Reveal>
        </div>
      </div>

      {/* the way in */}
      <Reveal delay={3.8} y={0} className="mx-auto mt-10 flex w-full max-w-[1320px] flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:mt-0">
        <a href={href.library} className="group flex items-center gap-5 py-3">
          <span className="relative block h-px w-14 overflow-hidden bg-ink/25 transition-all duration-[900ms] ease-out group-hover:w-28">
            <span className="absolute inset-0 -translate-x-full bg-wine transition-transform duration-[900ms] ease-out group-hover:translate-x-0" />
          </span>
          <span className="font-sans text-[12px] uppercase tracking-[0.32em] text-ink transition-colors duration-500 group-hover:text-wine">{ui.home.enter}</span>
        </a>
        <p className="flex flex-wrap items-baseline gap-x-3 text-ink/60">
          <span className="label">{ui.home.orAnywhere}</span>
          <RandomLink className="font-hand text-[21px] text-wine hover:text-ink" />
        </p>
      </Reveal>
    </main>
  )
}
