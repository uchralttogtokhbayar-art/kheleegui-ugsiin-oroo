import { motion } from 'framer-motion'
import { Reveal } from '../components/Atmosphere'
import { RandomLink } from '../components/RandomLink'
import { site, ui } from '../data/site'
import { poems } from '../lib/book'
import { href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const

export function LastPage() {
  const words = site.lastPage.split(' ')
  return (
    <main className="relative z-10 flex min-h-[100svh] flex-col px-5 pb-10 pt-32 sm:px-8 lg:px-12">
      <Reveal delay={0.2} y={0} className="text-center">
        <p className="label">{ui.last.label}</p>
      </Reveal>

      <div className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col items-center justify-center py-20 text-center">
        <p className="max-w-[22ch] font-display font-light italic leading-[1.14] tracking-[-0.01em] text-ink" style={{ fontSize: 'clamp(34px, 5vw, 70px)' }}>
          {words.map((w, i) => (
            <motion.span key={i} className="inline-block" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 1.6, delay: 0.8 + i * 0.16, ease }}>
              {w}&nbsp;
            </motion.span>
          ))}
        </p>

        {/* something pressed between the pages */}
        <Reveal delay={0.8 + words.length * 0.16 + 0.6} duration={2.4} className="mt-20">
          <a href={href.secret} className="group flex items-end gap-4 text-olive" aria-label={ui.secret.title} title={ui.secret.hint}>
          <svg viewBox="0 0 80 160" className="h-36 w-[4.5rem] -rotate-[14deg] transition-transform duration-1000 group-hover:-rotate-[6deg]" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden>
            <path d="M40 158 C 42 120, 36 80, 44 8" />
            {[[40, 130, -1], [41, 110, 1], [40, 92, -1], [42, 74, 1], [42, 56, -1], [43, 38, 1], [44, 22, -1]].map(([x, y, s], i) => (
              <path key={i} d={`M${x} ${y} C ${x + s * 10} ${y - 4}, ${x + s * 20} ${y - 16}, ${x + s * 14} ${y - 22} C ${x + s * 6} ${y - 18}, ${x + s * 2} ${y - 8}, ${x} ${y}`} fill="currentColor" fillOpacity="0.14" />
            ))}
          </svg>
          <p className="mb-2 whitespace-pre-line font-hand text-[21px] leading-tight text-wine -rotate-2">{ui.last.pressed}</p>
          </a>
        </Reveal>
      </div>

      <Reveal delay={0.8 + words.length * 0.16 + 1.2} className="mx-auto w-full max-w-[1320px]">
        <div className="hairline" />
        <div className="grid gap-10 pt-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-[46ch]">
            <p className="label">{ui.last.colophonLabel}</p>
            <p className="mt-4 font-serif text-[15.5px] leading-relaxed text-ink/65">
              {ui.last.colophon(poems.length)}
            </p>
            <p className="meta mt-4">{[site.collection, site.year, site.author].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end md:text-right">
            <p className="font-display text-[40px] italic leading-none text-ink/80">{ui.last.fin}</p>
            <a href={href.home} className="label ink-link min-h-[44px] pt-3 text-ink">{ui.last.close}</a>
            <RandomLink className="font-hand text-[21px] text-wine hover:text-ink" />
          </div>
        </div>
      </Reveal>
    </main>
  )
}
