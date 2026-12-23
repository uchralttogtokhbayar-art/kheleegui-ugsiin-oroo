import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { InView, Reveal } from '../components/Atmosphere'
import { site, ui } from '../data/site'
import { fragments, leftovers, openingLines, pad } from '../lib/book'
import { href } from '../lib/router'

const ease = [0.22, 1, 0.36, 1] as const

/** "Энд үлдсэн зүйлс" — reached only through small clues (a key on the desk, a pressed flower, a dot). */
export function Secret() {
  useEffect(() => {
    try {
      localStorage.setItem('unsaid-found', '1')
    } catch {
      /* private mode */
    }
  }, [])

  return (
    <main className="relative z-10 min-h-[100svh] bg-paper-deep px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      {/* a single candle's worth of light */}
      <div className="pointer-events-none fixed left-1/2 top-[-20vh] h-[80vh] w-[80vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(242,194,123,0.08),transparent)]" aria-hidden />

      <div className="relative mx-auto max-w-[760px]">
        <Reveal delay={0.3}><p className="font-hand text-[22px] text-wine">{ui.secret.label}</p></Reveal>
        <Reveal delay={0.6} duration={2}>
          <h1 className="mt-4 font-display font-light italic leading-[0.95] tracking-[-0.01em]" style={{ fontSize: 'clamp(44px, 7vw, 96px)' }}>{ui.secret.title}</h1>
        </Reveal>
        <Reveal delay={1.2}>
          <p className="mt-8 max-w-[44ch] font-serif text-[18px] italic leading-relaxed text-ink/60">{ui.secret.intro}</p>
        </Reveal>

        <motion.p className="mt-24 text-center font-display text-[clamp(26px,3.4vw,40px)] font-light italic leading-snug text-ink/90" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 2.4, delay: 1.8, ease }}>
          {site.idea}
        </motion.p>

        {leftovers.length > 0 && (
          <section className="mt-28">
            <InView className="flex items-center gap-4">
              <span className="label">{ui.secret.poems}</span>
              <span className="h-px flex-1 bg-ink/10" />
            </InView>
            <ul className="mt-6">
              {leftovers.map((p) => (
                <li key={p.slug}>
                  <InView>
                    <a href={href.poem(p.slug)} className="group block border-b border-ink/10 py-7">
                      <span className="meta">№ {pad(p.number)}</span>
                      <span className="mt-2 block font-display text-[clamp(26px,3vw,36px)] font-light leading-tight transition-colors group-hover:text-wine">{p.title}</span>
                      <span className="mt-3 block font-serif text-[16px] italic text-ink/50">{openingLines(p, 2).map((l) => l.text).join(' / ')} …</span>
                    </a>
                  </InView>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-24">
          <InView className="flex items-center gap-4">
            <span className="label">{ui.secret.fragments}</span>
            <span className="h-px flex-1 bg-ink/10" />
          </InView>
          {fragments.length ? (
            <div className="mt-10 space-y-16">
              {fragments.map((f, i) => (
                <InView key={i} className={i % 2 ? 'text-right' : ''}>
                  <p className="whitespace-pre-line font-serif text-[clamp(19px,1.6vw,22px)] leading-[1.7] text-ink/85">{f.text}</p>
                </InView>
              ))}
            </div>
          ) : (
            <p className="mt-8 font-hand text-[22px] leading-snug text-ink/45">{ui.secret.noFragments}</p>
          )}
        </section>

        <a href={href.home} className="label ink-link mt-28 inline-block min-h-[44px] text-ink">{ui.secret.leave}</a>
      </div>
    </main>
  )
}
