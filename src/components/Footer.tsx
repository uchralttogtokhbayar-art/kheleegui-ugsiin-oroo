import { site, ui } from '../data/site'
import { poems } from '../lib/book'
import { href } from '../lib/router'
import { RandomLink } from './RandomLink'

export function Footer() {
  return (
    <footer className="relative mx-auto mt-32 max-w-[1320px] px-5 pb-12 sm:px-8 lg:px-12">
      <div className="hairline" />
      <div className="mt-10 grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <RandomLink className="font-display text-[clamp(26px,3.2vw,40px)] font-light italic leading-tight text-ink hover:text-wine" />
        </div>
        <ul className="space-y-2">
          <li><a className="label ink-link" href={href.library}>{ui.footer.index}</a></li>
          <li><a className="label ink-link" href={href.letters}>{ui.footer.letters}</a></li>
          <li><a className="label ink-link" href={href.mood}>{ui.footer.mood}</a></li>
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
    </footer>
  )
}
