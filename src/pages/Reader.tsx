import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { BookOpen, ImageIcon, X } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { Asterism, Reveal } from '../components/Atmosphere'
import { PoemImage } from '../components/PoemImage'
import { Recording } from '../components/Recording'
import { FilmCard } from '../components/FilmCard'
import { RandomLink } from '../components/RandomLink'
import { ui } from '../data/site'
import type { Marginalia, Poem } from '../data/types'
import { isLetter, longDate, neighbours, pad, pageOf, stanzas, type Line } from '../lib/book'
import { go, href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const

export function Reader({ poem, reading, setReading }: { poem: Poem; reading: boolean; setReading: (v: boolean) => void }) {
  const { prev, next } = neighbours(poem.slug)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24 })
  const letter = isLetter(poem)
  const [picture, setPicture] = useState(false)

  // ← → turn pages, R reads, Esc returns
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (picture || t.closest('input,textarea,select,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' && next) go(href.poem(next.slug))
      else if (e.key === 'ArrowLeft' && prev) go(href.poem(prev.slug))
      else if (e.code === 'KeyR') setReading(!reading)
      else if (e.key === 'Escape' && reading) setReading(false)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [next, prev, reading, setReading, picture])

  return (
    <main className={`relative z-10 px-5 transition-[padding] duration-700 sm:px-8 ${reading ? 'pt-24 sm:pt-28' : 'pt-28 sm:pt-36'}`}>
      {/* how far into the page */}
      <motion.div className="fixed right-0 top-0 z-30 h-full w-px origin-top bg-wine/50" style={{ scaleY: progress }} aria-hidden />

      {reading ? <ReadingControls onExit={() => setReading(false)} /> : (
        <div className="mx-auto flex max-w-[1180px] items-center justify-between">
          <a href={href.library} className="label ink-link flex min-h-[44px] items-center">{ui.reader.back}</a>
          <div className="flex items-center gap-5 sm:gap-7">
            <button onClick={() => setPicture(true)} className="label flex min-h-[44px] items-center gap-2 text-ink/60 transition-colors hover:text-wine">
              <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden />
              {ui.image.open}
            </button>
            <button onClick={() => setReading(true)} className="label hidden min-h-[44px] items-center gap-2 text-ink/60 transition-colors hover:text-wine sm:flex" title={ui.reader.readingModeHint}>
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden />
              {ui.reader.readingMode}
            </button>
          </div>
        </div>
      )}

      <article className="mx-auto max-w-[1180px]" lang={poem.lang}>
        {/* the page's head */}
        <header className={`text-center transition-[margin] duration-700 ${reading ? 'mt-10' : 'mt-14 sm:mt-20'}`}>
          <AnimatePresence initial={false}>
            {!reading && (
              <motion.p key="meta" className="flex items-center justify-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                <span className="meta">№ {pad(poem.number)}</span>
                {poem.category && (
                  <>
                    <span className="h-px w-6 bg-ink/25" />
                    <span className="font-sans text-[10.5px] uppercase tracking-[0.24em] text-olive">{poem.category}</span>
                  </>
                )}
              </motion.p>
            )}
          </AnimatePresence>
          <Reveal delay={0.2} duration={1.6}>
            <h1 className="mx-auto mt-6 max-w-[16ch] text-balance font-display font-light leading-[0.98] tracking-[-0.015em]" style={{ fontSize: 'clamp(40px, 6.2vw, 88px)' }}>
              {poem.title}
            </h1>
          </Reveal>
          <Reveal delay={0.55}>
            {poem.date && <p className="mt-6 font-display text-[17px] italic text-ink/55">{longDate(poem.date)}</p>}
          </Reveal>
        </header>

        <Reveal delay={1} duration={2} className={`transition-[margin] duration-700 ${reading ? 'mt-16' : 'mt-16 sm:mt-24'}`}>
          <Verse poem={poem} reading={reading} letter={letter} />
          {poem.audio && <Recording file={poem.audio} />}
          {poem.film && !reading && <FilmCard name={poem.film} title={poem.title} />}
        </Reveal>

        {/* the foot of the page */}
        <footer className="mt-24 sm:mt-32">
          <Asterism />
          <p className="mt-10 text-center font-display text-[18px] italic text-ink/50">— {pageOf(poem)} —</p>

          <nav className={`mt-20 grid gap-y-8 border-t border-ink/15 pt-8 sm:grid-cols-2 sm:gap-x-10 ${reading ? 'opacity-60 transition-opacity hover:opacity-100' : ''}`} aria-label={ui.reader.turn}>
            {prev ? (
              <a href={href.poem(prev.slug)} className="group block">
                <span className="label transition-colors group-hover:text-wine">{ui.reader.prev}</span>
                <span lang={prev.lang} className="mt-2 block font-display text-[clamp(24px,2.6vw,32px)] font-light italic leading-tight transition-transform duration-700 group-hover:-translate-x-1">{prev.title}</span>
              </a>
            ) : (
              <a href={href.home} className="group block">
                <span className="label transition-colors group-hover:text-wine">{ui.reader.cover}</span>
                <span className="mt-2 block font-display text-[clamp(24px,2.6vw,32px)] font-light italic leading-tight">{ui.reader.firstPage}</span>
              </a>
            )}
            {next ? (
              <a href={href.poem(next.slug)} className="group block sm:text-right">
                <span className="label transition-colors group-hover:text-wine">{ui.reader.next}</span>
                <span lang={next.lang} className="mt-2 block font-display text-[clamp(24px,2.6vw,32px)] font-light italic leading-tight transition-transform duration-700 group-hover:translate-x-1">{next.title}</span>
              </a>
            ) : (
              <a href={href.last} className="group block sm:text-right">
                <span className="label transition-colors group-hover:text-wine">{ui.reader.oneMore}</span>
                <span className="mt-2 block font-display text-[clamp(24px,2.6vw,32px)] font-light italic leading-tight">{ui.reader.lastPage}</span>
              </a>
            )}
          </nav>

          {!reading && (
            <div className="mt-16 flex flex-wrap items-baseline justify-between gap-6 pb-4">
              <a href={href.library} className="label ink-link min-h-[44px]">{ui.reader.toContents}</a>
              <RandomLink className="font-hand text-[22px] text-wine hover:text-ink" />
            </div>
          )}
          {reading && <div className="h-24" />}
        </footer>
      </article>

      <AnimatePresence>{picture && <PoemImage poem={poem} onClose={() => setPicture(false)} />}</AnimatePresence>
    </main>
  )
}

// ── verse ─────────────────────────────────────────────────────

function Verse({ poem, reading, letter }: { poem: Poem; reading: boolean; letter: boolean }) {
  const notes = new Map<number, Marginalia>(poem.marginalia.map((m) => [m.line, m]))
  return (
    <div
      className="relative mx-auto w-fit max-w-[34rem] font-serif text-ink transition-[font-size] duration-700"
      style={{ fontSize: reading ? 'clamp(20px, 1.2vw + 13px, 25px)' : 'clamp(19px, 1vw + 12.5px, 23px)', lineHeight: 1.72 }}
    >
      {letter && !reading && <Postmark poem={poem} />}
      {stanzas(poem.body).map((stanza, si) => (
        <div key={si} className="mb-[1.6em] last:mb-0">
          {stanza.map((line) => (
            <VerseLine key={line.n} line={line} note={reading ? undefined : notes.get(line.n)} />
          ))}
        </div>
      ))}
    </div>
  )
}

function VerseLine({ line, note }: { line: Line; note?: Marginalia }) {
  return (
    <Fragment>
      <p className={`relative pl-[1.4em] -indent-[1.4em] ${line.italic ? 'italic text-ink/65' : ''}`} style={{ marginLeft: `${line.indent * 1.6}em` }}>
        {line.text}
        {note && <Note note={note} />}
      </p>
      {note && <NoteInline note={note} />}
    </Fragment>
  )
}

const inkClass = { wine: 'text-wine', olive: 'text-olive', pencil: 'text-ink/55' } as const

/** In the margin, on wide screens. */
function Note({ note }: { note: Marginalia }) {
  const left = note.side === 'left'
  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 2, delay: 0.6 }}
      className={`pointer-events-none absolute top-[0.1em] hidden w-[13rem] indent-0 font-hand text-[21px] leading-[1.1] lg:block ${inkClass[note.ink ?? 'wine']} ${left ? 'right-full mr-14 rotate-[-3deg] text-right' : 'left-full ml-14 rotate-[2.5deg]'}`}
    >
      <span className={`absolute top-[0.55em] h-px w-8 bg-current opacity-50 ${left ? '-right-11' : '-left-11'}`} aria-hidden />
      {note.text}
    </motion.span>
  )
}

/** Under the line, on narrow screens. */
function NoteInline({ note }: { note: Marginalia }) {
  return (
    <p className={`my-1 ml-[1.2em] indent-0 font-hand text-[19px] leading-tight lg:hidden ${inkClass[note.ink ?? 'wine']}`}>
      <span aria-hidden>↳ </span>
      {note.text}
    </p>
  )
}

// ── letters ───────────────────────────────────────────────

function Postmark({ poem }: { poem: Poem }) {
  return (
    <div className="pointer-events-none absolute -right-4 -top-20 rotate-[-12deg] text-wine/60 sm:-right-36 sm:-top-16" aria-hidden>
      <svg viewBox="0 0 120 120" className="h-24 w-24 sm:h-28 sm:w-28">
        <defs>
          <path id="pm" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
        </defs>
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <text fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6" fill="currentColor">
          <textPath href="#pm">{ui.reader.notSent}</textPath>
        </text>
        <text x="60" y="65" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="13" fill="currentColor">{poem.date ? poem.date.replace(/-/g, '.').slice(2) : `№ ${pad(poem.number)}`}</text>
      </svg>
    </div>
  )
}

// ── reading mode ──────────────────────────────────────────────

function ReadingControls({ onExit }: { onExit: () => void }) {
  const [awake, setAwake] = useState(true)
  useEffect(() => {
    let t = window.setTimeout(() => setAwake(false), 2400)
    const wake = () => {
      setAwake(true)
      window.clearTimeout(t)
      t = window.setTimeout(() => setAwake(false), 2400)
    }
    window.addEventListener('pointermove', wake)
    window.addEventListener('touchstart', wake)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('pointermove', wake)
      window.removeEventListener('touchstart', wake)
    }
  }, [])
  return (
    <motion.button
      onClick={onExit}
      animate={{ opacity: awake ? 1 : 0.15 }}
      transition={{ duration: 0.8, ease }}
      className="label fixed right-5 top-5 z-40 flex min-h-[44px] items-center gap-2 text-ink/70 hover:text-wine sm:right-8"
      title={ui.reader.leaveHint}
    >
      <X className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden />
      {ui.reader.leave}
    </motion.button>
  )
}
