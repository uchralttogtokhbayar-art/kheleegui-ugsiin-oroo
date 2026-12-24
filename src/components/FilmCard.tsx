import { InView } from './Atmosphere'
import { ui } from '../data/site'

/** A door from the poem into its film (public/kino/<name>/). */
export function FilmCard({ name, title }: { name: string; title: string }) {
  return (
    <InView className="mx-auto mt-16 max-w-[34rem]">
      <a href={`kino/${name}/`} className="group block">
        <div className="print-edge relative aspect-[16/9] overflow-hidden bg-paper-deep">
          <img src={`kino/${name}/art/s01.webp`} alt={title} loading="lazy" className="h-full w-full object-cover opacity-80 transition-[transform,opacity] duration-[1600ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04] group-hover:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink/50 text-ink transition-colors duration-500 group-hover:border-wine group-hover:bg-wine-deep/70" aria-hidden>
            <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-current"><path d="M7 4.5v15l12-7.5z" /></svg>
          </span>
          <p className="absolute bottom-4 left-5 font-hand text-[21px] text-ink/90">{ui.film.label}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
          <span className="label transition-colors group-hover:text-wine">{ui.film.watch}</span>
          <span className="font-serif text-[15px] italic text-ink/50">{ui.film.note}</span>
        </div>
      </a>
    </InView>
  )
}
