import { InView, Reveal } from '../components/Atmosphere'
import { site, ui } from '../data/site'
import { pad, recordings } from '../lib/book'
import { href } from '../lib/router'

/** "Өрөөний эзнээс" — a few words from the person who kept this room. */
export function Owner() {
  const paras = site.owner.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const handle = site.instagram.replace(/^@/, '')
  return (
    <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="grid gap-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-24">
        <header>
          <Reveal delay={0.1}><p className="label">{ui.owner.label}</p></Reveal>
          <Reveal delay={0.25}>
            <h1 className="mt-4 font-display font-light italic leading-[0.95] tracking-[-0.02em]" style={{ fontSize: 'clamp(44px, 6vw, 92px)' }}>{ui.owner.title}</h1>
          </Reveal>
          {site.author && (
            <Reveal delay={0.6} className="mt-10">
              <p className="font-hand text-[34px] leading-none text-wine">{site.author}</p>
              {handle && (
                <a href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noopener noreferrer" className="meta ink-link mt-4 inline-block min-h-[44px] pt-2">
                  {site.instagram}
                </a>
              )}
            </Reveal>
          )}
        </header>

        <div className="max-w-[60ch]">
          {paras.map((p, i) => (
            <Reveal key={i} delay={0.6 + i * 0.25}>
              <p className={`font-serif text-[clamp(19px,1.5vw,22px)] leading-[1.75] text-ink/85 ${i ? 'mt-7' : 'first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2em] first-letter:leading-[0.8] first-letter:text-wine'}`}>{p}</p>
            </Reveal>
          ))}
          <Reveal delay={1.4}>
            <p className="mt-14 font-display text-[24px] italic text-ink/60">{site.idea}</p>
          </Reveal>
        </div>
      </div>

      {/* the poet's own voice */}
      <section className="mt-32">
        <InView className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <span className="font-display text-[clamp(30px,3.4vw,46px)] font-light">{ui.owner.readings}</span>
          <span className="font-hand text-[21px] text-wine">— {ui.owner.readingsNote}</span>
        </InView>
        <div className="hairline mt-6" />
        {recordings.length ? (
          <ul>
            {recordings.map((p) => (
              <li key={p.slug}>
                <a href={href.poem(p.slug)} className="group flex items-baseline gap-5 border-b border-ink/10 py-6">
                  <span className="meta w-10">№{pad(p.number)}</span>
                  <span className="font-display text-[clamp(24px,2.4vw,32px)] font-light transition-colors group-hover:text-wine">{p.title}</span>
                  <span className="ml-auto font-hand text-[19px] text-wine/80">♪</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 font-serif text-[18px] italic text-ink/50">{ui.owner.noReadings}</p>
        )}
      </section>
    </main>
  )
}
