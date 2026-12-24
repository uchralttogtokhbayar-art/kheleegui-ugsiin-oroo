import { InView, Reveal } from '../components/Atmosphere'
import { FilmPoster } from '../components/FilmPoster'
import { ui } from '../data/site'
import { films } from '../lib/book'

/** "Хөдөлгөөнт шүлгүүд" — the small cinema at the back of the room. */
export function Films() {
  return (
    <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <header className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <Reveal delay={0.1}><p className="label">{ui.film.pageLabel}</p></Reveal>
          <Reveal delay={0.25}>
            <h1 className="mt-4 font-display font-light leading-[0.9] tracking-[-0.02em]" style={{ fontSize: 'clamp(48px, 7.4vw, 112px)' }}>
              {ui.film.pageTitle[0]} <span className="italic">{ui.film.pageTitle[1]}</span>
            </h1>
          </Reveal>
        </div>
        <Reveal delay={0.6} className="max-w-md lg:justify-self-end lg:pb-3">
          <p className="font-serif text-[18px] italic leading-relaxed text-ink/70">{ui.film.pageIntro}</p>
        </Reveal>
      </header>

      <div className="mt-16 space-y-24 lg:mt-24">
        {films.map((p, i) => (
          <InView key={p.slug} delay={i ? 0 : 0.5}>
            <FilmPoster poem={p} />
          </InView>
        ))}
      </div>
    </main>
  )
}
