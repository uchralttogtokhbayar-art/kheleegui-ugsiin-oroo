import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { HandArrow, Reveal } from '../components/Atmosphere'
import { FilmPoster } from '../components/FilmPoster'
import { ui } from '../data/site'
import { CATEGORIES, type Category, type Poem } from '../data/types'
import { countByCategory, featured, films, longDate, openingLines, pad, pageOf, poems, search, sectionOf, shortDate } from '../lib/book'
import { href } from '../lib/router'

// remembered for the visit, so coming back from a poem keeps your place
const memory: { q: string; cat: Category | 'All' } = { q: '', cat: 'All' }

export function Library() {
  const [q, setQ] = useState(memory.q)
  const [cat, setCat] = useState<Category | 'All'>(memory.cat)
  const results = useMemo(() => search(q, cat), [q, cat])
  const [hover, setHover] = useState<Poem | undefined>()
  const preview = hover && results.includes(hover) ? hover : results[0]

  const setQuery = (v: string) => { memory.q = v; setQ(v) }
  const setCategory = (c: Category | 'All') => { memory.cat = c; setCat(c) }

  return (
    <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      {/* heading */}
      <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <Reveal delay={0.1}><p className="label">{ui.library.label}</p></Reveal>
          <Reveal delay={0.25}>
            <h1 className="mt-4 font-display font-light leading-[0.9] tracking-[-0.02em]" style={{ fontSize: 'clamp(52px, 8vw, 120px)' }}>
              {ui.library.title}
            </h1>
          </Reveal>
        </div>
        <Reveal delay={0.6} className="relative max-w-md lg:justify-self-end lg:pb-3">
          <p className="font-serif text-[18px] italic leading-relaxed text-ink/70">
            {ui.library.intro(poems.length)}
          </p>
          <p className="mt-3 flex items-center gap-2 font-hand text-[21px] text-wine">
            <HandArrow className="h-5 w-10 rotate-[160deg] text-wine/70" />
            {ui.library.note}
          </p>
        </Reveal>
      </header>

      {/* the animated poems, shown first */}
      {films.length > 0 && (
        <Reveal delay={0.7} className="mt-16 grid gap-6 lg:mt-20 lg:grid-cols-[repeat(auto-fit,minmax(380px,1fr))]">
          {films.slice(0, 2).map((p) => <FilmPoster key={p.slug} poem={p} size="small" />)}
        </Reveal>
      )}

      {/* search and themes */}
      <Reveal delay={0.8} className="mt-16 lg:mt-24">
        <div className="hairline" />
        <div className="grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <label className="relative flex items-center gap-3 border-b border-ink/25 pb-2 focus-within:border-wine">
            <Search className="h-4 w-4 shrink-0 text-ink/45" strokeWidth={1.4} aria-hidden />
            <span className="sr-only">{ui.library.searchLabel}</span>
            <input
              id="poem-search"
              type="search"
              value={q}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.library.search}
              className="w-full bg-transparent font-display text-[22px] italic text-ink outline-none placeholder:text-ink/35 [&::-webkit-search-cancel-button]:hidden"
              autoComplete="off"
            />
            {q && (
              <button onClick={() => setQuery('')} className="grid h-11 w-11 shrink-0 place-items-center text-ink/50 hover:text-wine" aria-label={ui.library.clear}>
                <X className="h-4 w-4" strokeWidth={1.4} />
              </button>
            )}
          </label>
          <span className="meta lg:text-right" aria-live="polite">
            {ui.library.count(results.length, poems.length)}
          </span>
        </div>

        <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0" role="group" aria-label={ui.library.filterLabel}>
          <ul className="flex w-max gap-x-6 gap-y-3 sm:w-auto sm:flex-wrap">
            {(['All', ...CATEGORIES] as const).map((c) => {
              const active = cat === c
              const count = c === 'All' ? poems.length : countByCategory(c)
              return (
                <li key={c}>
                  <button
                    onClick={() => setCategory(c)}
                    aria-pressed={active}
                    disabled={!count}
                    className={`group flex min-h-[44px] items-baseline gap-1.5 font-sans text-[11px] uppercase tracking-[0.18em] transition-colors duration-500 disabled:opacity-30 ${active ? 'text-wine' : 'text-ink/55 hover:text-ink'}`}
                  >
                    <span className={`ink-link ${active ? '!bg-[length:100%_1px]' : ''}`}>{c === 'All' ? ui.library.all : c}</span>
                    <sup className="font-mono text-[9px] tracking-normal opacity-70">{count}</sup>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="hairline" />
      </Reveal>

      {/* the list, and a preview of the page under the cursor */}
      <div className="mt-6 grid gap-16 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div onMouseLeave={() => setHover(undefined)}>
        {/* the poet's own picks come first, until the reader searches or filters */}
        {!q.trim() && cat === 'All' && featured.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.85, ease: [0.22, 1, 0.36, 1] }} className="mb-16">
            <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-[26px] italic text-wine">{ui.library.featured}</span>
              <span className="font-hand text-[20px] text-wine/70">— {ui.library.featuredNote}</span>
            </p>
            <ol className="mt-2">
              {featured.map((p) => (
                <li key={`f-${p.slug}`}>
                  <Row poem={p} onHover={() => setHover(p)} />
                </li>
              ))}
            </ol>
            <p className="mt-16 flex items-center gap-4" aria-hidden>
              <span className="label">{ui.library.everything}</span>
              <span className="h-px flex-1 bg-ink/15" />
            </p>
          </motion.section>
        )}
        <ol className="relative">
          <AnimatePresence mode="popLayout" initial>
            {results.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                transition={{ duration: 0.9, delay: 0.9 + Math.min(i, 10) * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                {(i === 0 || sectionOf(results[i - 1]) !== sectionOf(p)) && (
                  <p className={`flex items-center gap-4 ${i ? 'mt-14' : 'mt-4'}`} aria-hidden>
                    <span className="font-display text-[22px] italic text-olive">{sectionOf(p)}</span>
                    <span className="h-px flex-1 bg-olive/25" />
                  </p>
                )}
                <Row poem={p} onHover={() => setHover(p)} />
              </motion.li>
            ))}
          </AnimatePresence>

          {!results.length && (
            <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20">
              <p className="font-display text-3xl font-light italic text-ink/70">{ui.library.empty}</p>
              <p className="mt-2 font-hand text-2xl text-wine">{ui.library.emptyNote}</p>
              <button onClick={() => { setQuery(''); setCategory('All') }} className="label ink-link mt-8 min-h-[44px] text-ink">
                {ui.library.showAll}
              </button>
            </motion.li>
          )}
        </ol>
        </div>

        <aside className="hidden xl:block" aria-hidden>
          <div className="sticky top-32">
            <AnimatePresence mode="wait">
              {preview && <Preview key={preview.slug} poem={preview} />}
            </AnimatePresence>
          </div>
        </aside>
      </div>
    </main>
  )
}

function Row({ poem, onHover }: { poem: Poem; onHover: () => void }) {
  return (
    <a
      href={href.poem(poem.slug)}
      onMouseEnter={onHover}
      onFocus={onHover}
      className="group grid grid-cols-[2.6rem_minmax(0,1fr)] gap-x-3 border-b border-ink/10 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:py-7"
    >
      <span className="meta pt-[0.65em] text-ink/45 transition-colors duration-500 group-hover:text-wine">№{pad(poem.number)}</span>
      <span className="min-w-0">
        <span className="flex items-baseline gap-3">
          <span
            lang={poem.lang}
            className="font-display text-[clamp(27px,3.3vw,42px)] font-light leading-[1.08] text-ink transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2 group-hover:italic"
          >
            {poem.title}
          </span>
          <span className="mb-[0.45em] hidden flex-1 border-b border-dotted border-ink/25 sm:block" />
          <span className="meta hidden shrink-0 sm:inline">{ui.page(pageOf(poem))}</span>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          {poem.category && <span className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-olive">{poem.category}</span>}
          {poem.date && <span className="meta text-[11px]">{shortDate(poem.date)}</span>}
          {poem.film && <span className="font-hand text-[17px] leading-none text-wine">▶ {ui.film.badge}</span>}
        </span>
        <span lang={poem.lang} className="mt-3 block max-w-[52ch] font-serif text-[16px] italic leading-relaxed text-ink/60 xl:hidden">{poem.intro}</span>
      </span>
    </a>
  )
}

function Preview({ poem }: { poem: Poem }) {
  const opening = openingLines(poem, 6)
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, rotate: 0.4 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative bg-paper-light px-10 pb-10 pt-9 shadow-[0_30px_60px_-40px_rgba(40,28,20,0.5)]"
    >
      <div className="flex items-start justify-between">
        <span className="font-display text-[96px] font-light leading-[0.8] text-ink/10">{pad(poem.number)}</span>
        <span className="meta pt-2 text-right">
          {poem.date && <>{longDate(poem.date)}<br /></>}{ui.page(pageOf(poem))}
        </span>
      </div>
      {poem.category && <p className="mt-6 font-sans text-[10.5px] uppercase tracking-[0.22em] text-olive">{poem.category}</p>}
      <p lang={poem.lang} className="mt-2 font-display text-[34px] font-light italic leading-tight">{poem.title}</p>
      <div className="my-7 h-px w-10 bg-wine/50" />
      <div lang={poem.lang} className="font-serif text-[17px] leading-[1.75] text-ink/80">
        {opening.map((l) => (
          <p key={l.n} className={l.italic ? 'italic' : ''} style={{ paddingLeft: `${l.indent * 1.4}em` }}>{l.text}</p>
        ))}
        <p className="text-ink/35">…</p>
      </div>
    </motion.div>
  )
}
