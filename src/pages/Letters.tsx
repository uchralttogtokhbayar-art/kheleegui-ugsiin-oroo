import { motion } from 'framer-motion'
import { InView, Reveal } from '../components/Atmosphere'
import { ui } from '../data/site'
import type { Poem } from '../data/types'
import { letters, longDate, openingLines, pad } from '../lib/book'
import { href } from '../lib/router'

export function Letters() {
  return (
    <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <header className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <Reveal delay={0.1}><p className="label">{ui.letters.label}</p></Reveal>
          <Reveal delay={0.25}>
            <h1 className="mt-4 font-display font-light leading-[0.9] tracking-[-0.02em]" style={{ fontSize: 'clamp(52px, 8vw, 120px)' }}>
              {ui.letters.title[0]} <span className="italic">{ui.letters.title[1]}</span>
            </h1>
          </Reveal>
        </div>
        <Reveal delay={0.6} className="max-w-md lg:justify-self-end lg:pb-3">
          <p className="font-serif text-[18px] italic leading-relaxed text-ink/70">
            {ui.letters.intro}
          </p>
          <p className="meta mt-5">{ui.letters.count(letters.length)}</p>
        </Reveal>
      </header>

      <ol className="mt-20 grid gap-x-12 gap-y-16 md:grid-cols-2 lg:mt-28 lg:gap-x-20 lg:gap-y-24">
        {letters.map((p, i) => (
          <li key={p.slug} className={i % 2 ? 'md:mt-24' : ''}>
            <InView delay={0.15 * (i % 2)}>
              <Envelope poem={p} tilt={[-1.4, 1.1, -0.6, 1.6][i % 4]} />
            </InView>
          </li>
        ))}
      </ol>

      {!letters.length && <p className="mt-20 font-display text-3xl italic text-ink/60">{ui.letters.empty}</p>}
    </main>
  )
}

function Envelope({ poem, tilt }: { poem: Poem; tilt: number }) {
  return (
    <a href={href.poem(poem.slug)} className="group block" aria-label={poem.title}>
      <motion.div className="relative aspect-[1.6] [perspective:900px]" style={{ rotate: tilt }} whileHover={{ y: -6, rotate: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
        {/* the letter inside, which rises when you lean in */}
        <div className="absolute inset-x-[7%] top-[6%] z-[1] h-[80%] bg-[#f6f2ea] px-[7%] pt-[6%] shadow-sm transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-[22%]">
          <p className="font-serif text-[13px] italic text-ink/60">{openingLines(poem, 1)[0]?.text}</p>
          <div className="mt-2 space-y-[7px]" aria-hidden>
            {[92, 100, 84, 96, 60].map((w, i) => <div key={i} className="h-px bg-ink/15" style={{ width: `${w}%` }} />)}
          </div>
        </div>

        {/* the envelope body */}
        <div className="print-edge absolute inset-0 z-[2] overflow-hidden bg-[#e4dccb]">
          <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d="M0 100 L80 52 L160 100" fill="#ddd4c1" stroke="#211f1c" strokeOpacity="0.12" strokeWidth="0.3" />
            <path d="M0 0 L66 58 M160 0 L94 58" stroke="#211f1c" strokeOpacity="0.1" strokeWidth="0.3" />
          </svg>
          <div className="paper-texture !absolute opacity-40" aria-hidden />
        </div>

        {/* the flap */}
        <div className="absolute inset-x-0 top-0 z-[3] h-[58%] origin-top [transform-style:preserve-3d] group-hover:z-0 group-hover:[transform:rotateX(170deg)]" style={{ transition: 'transform 0.9s cubic-bezier(.22,1,.36,1), z-index 0s 0.28s' }}>
          <svg viewBox="0 0 160 58" preserveAspectRatio="none" className="h-full w-full drop-shadow-[0_2px_2px_rgba(40,28,20,0.12)]" aria-hidden>
            <path d="M0 0 L160 0 L80 58 Z" fill="#e8e0cf" />
          </svg>
          <span className="absolute left-1/2 top-[64%] h-6 w-6 -translate-x-1/2 rounded-full bg-wine/80 shadow-inner transition-opacity duration-300 group-hover:opacity-0" aria-hidden />
        </div>

        {/* address, stamp, postmark */}
        <div className="pointer-events-none absolute inset-0 z-10 p-[6%]">
          <div className="absolute right-[6%] top-[9%] flex h-[30%] w-[15%] min-w-[48px] flex-col items-center justify-center border border-dashed border-olive/60 bg-paper-light/70 transition-opacity duration-500 group-hover:opacity-0">
            <span className="font-display text-[22px] italic leading-none text-olive">{pad(poem.number)}</span>
            <span className="mt-1 font-mono text-[6.5px] uppercase tracking-widest text-olive/80">{ui.letters.stamp}</span>
          </div>
          <div className="absolute bottom-[12%] left-[8%] right-[30%] transition-opacity duration-500 group-hover:opacity-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">{ui.letters.to}</p>
            <p className="mt-1 font-hand text-[clamp(22px,2.3vw,30px)] leading-[1.05] text-ink/85">{ui.letters.someone}</p>
          </div>
          <span className="absolute bottom-[10%] right-[7%] rotate-[-8deg] border border-wine/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-wine/80 transition-opacity duration-500 group-hover:opacity-0">{ui.letters.notSent}</span>
        </div>
      </motion.div>

      <div className="mt-7 flex items-baseline justify-between gap-6">
        <p className="font-display text-[clamp(24px,2.4vw,32px)] font-light leading-tight transition-colors duration-500 group-hover:text-wine">{poem.title}</p>
        <p className="meta shrink-0">{poem.date ? longDate(poem.date) : `№ ${pad(poem.number)}`}</p>
      </div>
      <p className="mt-2 max-w-[46ch] font-serif text-[16px] italic leading-relaxed text-ink/60">{poem.intro}</p>
    </a>
  )
}
