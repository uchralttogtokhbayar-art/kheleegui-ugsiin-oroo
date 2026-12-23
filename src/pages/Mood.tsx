import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { Reveal } from '../components/Atmosphere'
import { MOODS, ui } from '../data/site'
import type { MoodId, Poem } from '../data/types'
import { byMood, openingLines, pad, shortDate } from '../lib/book'
import { href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const
const memory: { mood?: MoodId } = {}

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5)

export function Mood() {
  const [mood, setMood] = useState<MoodId | undefined>(memory.mood)
  const [round, setRound] = useState(0)
  const answer = useRef<HTMLDivElement>(null)

  // only poems the poet tagged with this feeling; the poet's best come first
  const order = useMemo(() => {
    if (!mood) return []
    const pool = byMood(mood)
    return [...shuffle(pool.filter((p) => p.featured)), ...shuffle(pool.filter((p) => !p.featured))]
  }, [mood])
  const pick = order.length ? order[(round - 1 + order.length) % order.length] : undefined

  const choose = (id: MoodId) => {
    memory.mood = id
    setMood(id)
    setRound(1)
    window.setTimeout(() => answer.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
  }

  const current = MOODS.find((m) => m.id === mood)

  return (
    <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <header className="lg:sticky lg:top-40 lg:self-start">
          <Reveal delay={0.1}><p className="label">{ui.mood.label}</p></Reveal>
          <Reveal delay={0.25}>
            <h1 className="mt-4 font-display font-light leading-[0.95] tracking-[-0.02em]" style={{ fontSize: 'clamp(40px, 5vw, 80px)' }}>
              {ui.mood.title[0]} <span className="italic">{ui.mood.title[1]}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.6}>
            <p className="mt-8 max-w-sm font-serif text-[18px] italic leading-relaxed text-ink/65">
              {ui.mood.intro}
            </p>
          </Reveal>
        </header>

        <ol className="space-y-1" aria-label={ui.mood.choose}>
          {MOODS.map((m, i) => {
            const active = m.id === mood
            return (
              <motion.li key={m.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.5 + i * 0.1, ease }}>
                <button
                  onClick={() => choose(m.id)}
                  aria-pressed={active}
                  className={`group flex w-full items-baseline gap-5 border-b border-ink/10 py-5 text-left transition-opacity duration-700 ${mood && !active ? 'opacity-35 hover:opacity-80' : ''}`}
                >
                  <span className={`meta w-6 shrink-0 ${active ? 'text-wine' : ''}`}>{pad(i + 1)}</span>
                  <span className={`relative font-display text-[clamp(28px,3.6vw,48px)] font-light leading-[1.1] transition-all duration-700 group-hover:translate-x-1 ${active ? 'italic text-wine' : 'text-ink'}`}>
                    {m.label}
                    {active && (
                      <motion.svg viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-wine/60" aria-hidden>
                        <motion.path d="M2 12 C 60 4, 140 18, 200 9 S 280 6, 298 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease }} />
                      </motion.svg>
                    )}
                  </span>
                </button>
              </motion.li>
            )
          })}
        </ol>
      </div>

      <div ref={answer} className="scroll-mt-28">
        <AnimatePresence mode="wait">
          {current && (
            <motion.section key={`${current.id}-${round}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 1, ease }} className="mt-28 lg:mt-36" aria-live="polite">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <p className="max-w-[30ch] font-hand text-[clamp(26px,3vw,36px)] leading-[1.1] text-wine">{current.reply}</p>
                {order.length > 1 && (
                  <button onClick={() => setRound((r) => r + 1)} className="label ink-link min-h-[44px] text-ink">
                    {ui.mood.others} <span className="font-mono text-[10px] tracking-normal text-ink/40">({((round - 1) % order.length) + 1}/{order.length})</span>
                  </button>
                )}
              </div>
              <div className="hairline mt-8" />
              {pick ? <Pick poem={pick} /> : <p className="py-10 font-serif text-[18px] italic text-ink/60">{ui.mood.none}</p>}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}

function Pick({ poem }: { poem: Poem }) {
  const lines = openingLines(poem, 6)
  return (
    <motion.a
      href={href.poem(poem.slug)}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.3, ease }}
      className="group grid gap-x-16 gap-y-6 py-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
    >
      <div>
        <p className="meta">{[`№ ${pad(poem.number)}`, poem.category, shortDate(poem.date)].filter(Boolean).join(' · ')}</p>
        <p lang={poem.lang} className="mt-4 font-display text-[clamp(34px,4vw,56px)] font-light leading-[1.02] transition-colors duration-500 group-hover:text-wine">{poem.title}</p>
        <p className="label mt-8 transition-colors group-hover:text-wine">{ui.mood.open}</p>
      </div>
      <div lang={poem.lang} className="border-l border-wine-deep/70 pl-6 font-serif text-[clamp(17px,1.4vw,20px)] italic leading-[1.75] text-ink/70">
        {lines.map((l) => <p key={l.n}>{l.text}</p>)}
        <p className="text-ink/30">…</p>
      </div>
    </motion.a>
  )
}
