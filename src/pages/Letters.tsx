import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { InView, Reveal } from '../components/Atmosphere'
import { ui } from '../data/site'
import { LETTER_GROUPS, type Poem } from '../data/types'
import { letters, lettersIn, openingLines, pad, stanzas } from '../lib/book'
import { href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const

export function Letters() {
  const [open, setOpen] = useState<Poem | null>(null)

  return (
    <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <header className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <Reveal delay={0.1}><p className="label">{ui.letters.label}</p></Reveal>
          <Reveal delay={0.25}>
            <h1 className="mt-4 font-display font-light leading-[0.9] tracking-[-0.02em]" style={{ fontSize: 'clamp(48px, 7.4vw, 112px)' }}>
              {ui.letters.title[0]} <span className="italic">{ui.letters.title[1]}</span>
            </h1>
          </Reveal>
        </div>
        <Reveal delay={0.6} className="max-w-md lg:justify-self-end lg:pb-3">
          <p className="font-serif text-[18px] italic leading-relaxed text-ink/70">{ui.letters.intro}</p>
          <p className="meta mt-5">{ui.letters.count(letters.length)}</p>
        </Reveal>
      </header>

      {/* four bundles, each tied with its own string */}
      <nav className="mt-16 flex flex-wrap gap-x-8 gap-y-2 border-y border-ink/10 py-4" aria-label={ui.letters.title.join(' ')}>
        {LETTER_GROUPS.map((g, i) => (
          <a key={g.id} href={`#letters`} onClick={(e) => { e.preventDefault(); document.getElementById(`bundle-${i}`)?.scrollIntoView({ behavior: 'smooth' }) }} className="label ink-link min-h-[44px] content-center">
            {g.title} <sup className="font-mono text-[9px] tracking-normal opacity-60">{lettersIn(g.id).length}</sup>
          </a>
        ))}
      </nav>

      {LETTER_GROUPS.map((g, gi) => {
        const items = lettersIn(g.id)
        return (
          <section key={g.id} id={`bundle-${gi}`} className="scroll-mt-28 pt-20 lg:pt-28">
            <InView className="flex items-baseline gap-5">
              <span className="font-display text-[clamp(30px,3.6vw,48px)] font-light italic text-ink">{g.title}</span>
              <span className="h-px flex-1 bg-wine-deep/60" />
              <span className="meta">{pad(items.length)}</span>
            </InView>
            {items.length ? (
              <ol className="mt-12 grid gap-x-12 gap-y-16 md:grid-cols-2 lg:gap-x-20 xl:grid-cols-3">
                {items.map((p, i) => (
                  <li key={p.slug}>
                    <InView delay={0.1 * (i % 3)}>
                      <Envelope poem={p} tilt={[-1.4, 1.1, -0.6, 1.6][(i + gi) % 4]} onOpen={() => setOpen(p)} />
                    </InView>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-8 font-hand text-[22px] text-ink/50">{ui.letters.groupEmpty}</p>
            )}
          </section>
        )
      })}

      {!letters.length && <p className="mt-20 font-display text-3xl italic text-ink/60">{ui.letters.empty}</p>}

      <AnimatePresence>{open && <OpenLetter poem={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </main>
  )
}

function Envelope({ poem, tilt, onOpen }: { poem: Poem; tilt: number; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="group block w-full text-left" aria-label={`${ui.letters.open}: ${poem.title}`}>
      <motion.div className="relative aspect-[1.6] [perspective:900px]" style={{ rotate: tilt }} whileHover={{ y: -6, rotate: 0 }} transition={{ duration: 0.9, ease }}>
        <div className="absolute inset-x-[7%] top-[6%] z-[1] h-[80%] bg-[#f3ede2] px-[7%] pt-[6%] shadow-sm transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-[22%]">
          <p className="truncate font-serif text-[13px] italic text-sheet-ink/60">{openingLines(poem, 1)[0]?.text}</p>
          <div className="mt-2 space-y-[7px]" aria-hidden>
            {[92, 100, 84, 96, 60].map((w, i) => <div key={i} className="h-px bg-sheet-ink/15" style={{ width: `${w}%` }} />)}
          </div>
        </div>
        <div className="print-edge absolute inset-0 z-[2] overflow-hidden bg-sheet-shade">
          <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d="M0 100 L80 52 L160 100" fill="#cfc3ae" stroke="#1c1a18" strokeOpacity="0.12" strokeWidth="0.3" />
            <path d="M0 0 L66 58 M160 0 L94 58" stroke="#1c1a18" strokeOpacity="0.1" strokeWidth="0.3" />
          </svg>
        </div>
        <div className="absolute inset-x-0 top-0 z-[3] h-[58%] origin-top [transform-style:preserve-3d] group-hover:z-0 group-hover:[transform:rotateX(170deg)]" style={{ transition: 'transform 0.9s cubic-bezier(.22,1,.36,1), z-index 0s 0.28s' }}>
          <svg viewBox="0 0 160 58" preserveAspectRatio="none" className="h-full w-full drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]" aria-hidden>
            <path d="M0 0 L160 0 L80 58 Z" fill="#ddd2bf" />
          </svg>
          <span className="absolute left-1/2 top-[64%] h-6 w-6 -translate-x-1/2 rounded-full bg-wine-deep shadow-inner transition-opacity duration-300 group-hover:opacity-0" aria-hidden />
        </div>
        <div className="pointer-events-none absolute inset-0 z-10 p-[6%]">
          <div className="absolute right-[6%] top-[9%] flex h-[30%] w-[15%] min-w-[48px] flex-col items-center justify-center border border-dashed border-[#6f6a62] bg-[#efe8dc] transition-opacity duration-500 group-hover:opacity-0">
            <span className="font-display text-[22px] italic leading-none text-[#5d5850]">{pad(poem.number)}</span>
            <span className="mt-1 font-mono text-[6.5px] uppercase tracking-widest text-[#5d5850]">{ui.letters.stamp}</span>
          </div>
          <div className="absolute bottom-[12%] left-[8%] right-[30%] transition-opacity duration-500 group-hover:opacity-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sheet-ink/50">{ui.letters.to}</p>
            <p className="mt-1 font-hand text-[clamp(20px,2vw,27px)] leading-[1.05] text-sheet-ink/85">{ui.letters.someone}</p>
          </div>
          <span className="absolute bottom-[10%] right-[7%] rotate-[-8deg] border border-wine-deep px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-wine-deep transition-opacity duration-500 group-hover:opacity-0">{ui.letters.notSent}</span>
        </div>
      </motion.div>
      <div className="mt-7 flex items-baseline justify-between gap-6">
        <p className="font-display text-[clamp(23px,2.2vw,30px)] font-light leading-tight transition-colors duration-500 group-hover:text-wine">{poem.title}</p>
        <p className="meta shrink-0">№ {pad(poem.number)}</p>
      </div>
    </button>
  )
}

/** The envelope opens, the letter slides out and unfolds on a sheet of paper. */
function OpenLetter({ poem, onClose }: { poem: Poem; onClose: () => void }) {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState(reduce ? 2 : 0) // 0 sealed → 1 flap open → 2 letter unfolded

  useEffect(() => {
    const a = reduce ? 0 : window.setTimeout(() => setStage(1), 250)
    const b = reduce ? 0 : window.setTimeout(() => setStage(2), 1150)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = ''
    }
  }, [onClose, reduce])

  return createPortal(
    <motion.div className="fixed inset-0 z-[70] overflow-y-auto bg-black/85" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} role="dialog" aria-label={poem.title} onClick={onClose}>
      <button onClick={onClose} className="label fixed right-5 top-5 z-10 flex min-h-[44px] items-center gap-2 text-ink hover:text-wine sm:right-8">
        <X className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden />
        {ui.nav.close}
      </button>

      <div className="flex min-h-full items-center justify-center px-4 py-20" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          {stage < 2 ? (
            <motion.div key="env" className="relative aspect-[1.6] w-[min(86vw,460px)] [perspective:1000px]" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.6, ease }}>
              <motion.div className="absolute inset-x-[7%] top-[6%] h-[80%] bg-[#f3ede2]" animate={{ y: stage === 1 ? '-45%' : '0%' }} transition={{ duration: 0.8, ease, delay: 0.25 }} />
              <div className="print-edge absolute inset-0 bg-sheet-shade" />
              <motion.div className="absolute inset-x-0 top-0 h-[58%] origin-top [transform-style:preserve-3d]" animate={{ rotateX: stage === 1 ? 170 : 0, zIndex: stage === 1 ? 0 : 3 }} transition={{ duration: 0.6, ease }}>
                <svg viewBox="0 0 160 58" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
                  <path d="M0 0 L160 0 L80 58 Z" fill="#ddd2bf" />
                </svg>
              </motion.div>
            </motion.div>
          ) : (
            <motion.article
              key="sheet"
              className="relative w-full max-w-[640px] bg-sheet px-7 pb-14 pt-12 text-sheet-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] sm:px-14"
              initial={{ opacity: 0, scaleY: 0.35, y: 40 }}
              animate={{ opacity: 1, scaleY: 1, y: 0 }}
              transition={{ duration: 0.9, ease }}
              style={{ transformOrigin: 'top center', backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.04) 0, transparent 30%, transparent 66%, rgba(0,0,0,0.05) 67%, transparent 69%)' }}
              lang="mn"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-sheet-ink/50">№ {pad(poem.number)}</p>
              <h2 className="mt-4 font-display text-[clamp(30px,4vw,44px)] font-light italic leading-tight">{poem.title}</h2>
              <div className="mt-8 h-px w-12 bg-wine-deep" />
              <div className="mt-8 font-serif text-[clamp(17px,1.4vw,19px)] leading-[1.75]">
                {stanzas(poem.body).map((st, i) => (
                  <div key={i} className="mb-[1.4em] last:mb-0">
                    {st.map((l) => (
                      <p key={l.n} className={`pl-[1.4em] -indent-[1.4em] ${l.italic ? 'italic text-sheet-ink/60' : ''}`} style={{ marginLeft: `${l.indent * 1.6}em` }}>{l.text}</p>
                    ))}
                  </div>
                ))}
              </div>
              <a href={href.poem(poem.slug)} className="mt-12 inline-block font-sans text-[11px] uppercase tracking-[0.22em] text-wine-deep hover:underline">
                {ui.letters.read}
              </a>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </motion.div>,
    document.body,
  )
}
