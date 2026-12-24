import { site, ui } from '../data/site'
import { poems } from '../lib/book'
import { href } from '../lib/router'
import { RandomLink } from './RandomLink'

export function Footer() {
  return (
    <footer className="relative mx-auto mt-32 max-w-[1320px] px-5 pb-24 sm:px-8 lg:px-12">
      <div className="hairline" />
      <div className="mt-10 grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <RandomLink className="font-display text-[clamp(26px,3.2vw,40px)] font-light italic leading-tight text-ink hover:text-wine" />
        </div>
        <ul className="space-y-2">
          <li><a className="label ink-link" href={href.home}>← {ui.nav.back}</a></li>
          <li><a className="label ink-link" href={href.library}>{ui.footer.index}</a></li>
          <li><a className="label ink-link text-wine" href={href.films}>▶ {ui.film.pageTitle.join(' ')}</a></li>
          <li><a className="label ink-link" href={href.letters}>{ui.footer.letters}</a></li>
          <li><a className="label ink-link" href={href.mood}>{ui.footer.mood}</a></li>
          <li><a className="label ink-link" href={href.owner}>{ui.footer.owner}</a></li>
          <li><a className="label ink-link" href={href.last}>{ui.footer.last}</a></li>
        </ul>
        <p className="meta leading-relaxed md:text-right">
          {site.title}
          <br />
          {site.collection} · {ui.pages(poems.length)}
          <br />
          {[site.author, site.year].filter(Boolean).join(', ')}
        </p>
      </div>
      <p className="mt-16 text-center font-display text-[20px] italic text-ink/55">
        {ui.footer.thanks}
        {/* a full stop that is also a door */}
        <a href={href.secret} className="ml-1 inline-block px-1 text-ink/25 transition-colors duration-1000 hover:text-wine" aria-label={ui.secret.title} title={ui.secret.hint}>
          ·
        </a>
      </p>
    </footer>
  )
}
