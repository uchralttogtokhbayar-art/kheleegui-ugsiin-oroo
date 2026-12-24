import { ui } from '../data/site'
import type { Poem } from '../data/types'
import { pad } from '../lib/book'
import { href } from '../lib/router'

export const filmInfo = (p: Poem) => ui.films[p.film!] ?? { title: p.title, blurb: '', meta: '' }

/** A large cinematic poster for one animated poem. */
export function FilmPoster({ poem, size = 'large' }: { poem: Poem; size?: 'large' | 'small' }) {
  const f = filmInfo(poem)
  const big = size === 'large'
  return (
    <article className="group relative">
      <a href={href.film(poem.film!)} className="block" aria-label={`${ui.film.play}: ${f.title}`}>
        <div className={`print-edge relative overflow-hidden bg-black ${big ? 'aspect-[16/9] sm:aspect-[21/9]' : 'aspect-[16/9] sm:aspect-[24/9]'}`}>
          <img src={`kino/${poem.film}/poster.webp`} alt="" loading="lazy" className="h-full w-full object-cover opacity-75 transition-[transform,opacity] duration-[2000ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05] group-hover:opacity-100" />
          {/* letterbox and a little cinema dark */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30" />
          <span className="absolute left-4 top-4 flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.28em] text-ink/80 sm:left-6 sm:top-5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-wine" aria-hidden />
            {ui.film.pageLabel}
          </span>
          <span className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink/60 bg-black/20 text-ink backdrop-blur-[2px] transition-all duration-700 group-hover:scale-110 group-hover:border-wine group-hover:bg-wine-deep/80 ${big ? 'h-20 w-20' : 'h-14 w-14'}`} aria-hidden>
            <svg viewBox="0 0 24 24" className={`ml-1 fill-current ${big ? 'h-7 w-7' : 'h-5 w-5'}`}><path d="M7 4.5v15l12-7.5z" /></svg>
          </span>
          <div className={`absolute inset-x-0 bottom-0 ${big ? 'p-5 sm:p-8' : 'p-4'}`}>
            <p className="meta text-ink/60">№ {pad(poem.number)}</p>
            <h3 className={`mt-1 font-display font-light italic leading-[1.02] text-ink ${big ? 'text-[clamp(30px,4.6vw,64px)]' : 'text-[clamp(24px,2.4vw,32px)]'}`}>{f.title}</h3>
          </div>
        </div>
      </a>
      {big && (
        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_auto] md:items-start">
          <div>
            {f.blurb && <p className="max-w-[56ch] font-serif text-[18px] leading-relaxed text-ink/75">{f.blurb}</p>}
            {f.meta && <p className="meta mt-3">{f.meta}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={href.film(poem.film!)} className="flex min-h-[48px] items-center gap-3 bg-ink px-6 font-sans text-[12px] uppercase tracking-[0.24em] text-paper transition-colors hover:bg-wine">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden><path d="M7 4.5v15l12-7.5z" /></svg>
              {ui.film.play}
            </a>
            <a href={href.poem(poem.slug)} className="label ink-link min-h-[44px] content-center">{ui.film.readPoem}</a>
          </div>
        </div>
      )}
    </article>
  )
}
