import { type Category, type Fragment, type LetterGroup, type MoodId, type Poem } from '../data/types'
import { parseCollection } from './parse'

// Every .txt file in /poems is read; usually there is just poems/шүлгүүд.txt.
const files = import.meta.glob<string>('/poems/*.txt', { query: '?raw', import: 'default', eager: true })

const all: Poem[] = []
for (const [path, raw] of Object.entries(files)) {
  const { poems, errors } = parseCollection(path.split('/').pop()!, raw)
  errors.forEach((e) => console.warn(e))
  for (const p of poems) if (!all.some((q) => q.number === p.number)) all.push(p)
}

/** All poems in reading order (by number). */
export const poems: Poem[] = all.sort((a, b) => a.number - b.number)

export const getPoem = (slug: string) => poems.find((p) => p.slug === slug)

export const indexOf = (slug: string) => poems.findIndex((p) => p.slug === slug)

/** Odd, recto page numbers, as if the poems were printed after the front matter. */
export const pageOf = (poem: Poem) => 9 + indexOf(poem.slug) * 2

export const neighbours = (slug: string) => {
  const i = indexOf(slug)
  return { prev: i > 0 ? poems[i - 1] : undefined, next: i < poems.length - 1 ? poems[i + 1] : undefined }
}

export const randomPoem = (exclude?: string) => {
  const pool = poems.length > 1 ? poems.filter((p) => p.slug !== exclude) : poems
  return pool[Math.floor(Math.random() * pool.length)]
}

export const isLetter = (p: Poem) => !!p.letter

export const lettersIn = (g: LetterGroup) => poems.filter((p) => p.letter === g)

/** Poems that also live in the secret room (#үлдсэн). */
export const leftovers = poems.filter((p) => p.leftover)

/** Poems that became films (#кино:…). */
export const films = poems.filter((p) => p.film)

/** Poems the poet has recorded (#аудио:…). */
export const recordings = poems.filter((p) => p.audio)

// Fragments for the secret room: poems/үлдсэн-зүйлс.md, one per paragraph.
// Lines starting with # and anything above the first ---- line are notes for the poet.
const fragmentFiles = import.meta.glob<string>('/poems/*.md', { query: '?raw', import: 'default', eager: true })
export const fragments: Fragment[] = Object.values(fragmentFiles)
  .flatMap((raw) => {
    const text = raw.replace(/\r/g, '')
    const body = text.includes('\n----') ? text.slice(text.indexOf('\n----') + 5) : text
    return body.split(/\n\s*\n/)
  })
  .map((t) => t.split('\n').filter((l) => !l.trim().startsWith('#')).join('\n').trim())
  .filter(Boolean)
  .map((text) => ({ text }))

/** The poet's own picks (#шилдэг), shown first in the contents. */
export const featured = poems.filter((p) => p.featured)

export const letters = poems.filter(isLetter)

export const byMood = (mood: MoodId) => poems.filter((p) => p.moods.includes(mood))

export const countByCategory = (cat: Category) => poems.filter((p) => p.category === cat).length

const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')

export const search = (query: string, category: Category | 'All') => {
  const q = fold(query.trim())
  return poems.filter((p) => {
    if (category !== 'All' && p.category !== category) return false
    if (!q) return true
    const hay = fold([p.title, p.body, p.category ?? '', String(p.number), p.date ?? ''].join(' '))
    return q.split(/\s+/).every((w) => hay.includes(w))
  })
}

// ── typography helpers ───────────────────────────────────────

export const pad = (n: number, len = 2) => String(n).padStart(len, '0')

/** '2024-11-03' → '2024 оны 11-р сарын 3' (read as a calendar date, not UTC). */
export const longDate = (iso?: string) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return `${y} оны ${m}-р сарын ${d}`
}

/** '2024-11-03' → '03.XI.24' — the archive's shorthand. */
export const shortDate = (iso?: string) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][m - 1]
  return `${pad(d)}.${roman}.${String(y).slice(2)}`
}

/** Section heading in the index: the year if the poem is dated, otherwise every ten poems (01–10, 11–20 …). */
export const sectionOf = (p: Poem) => {
  if (p.date) return p.date.slice(0, 4)
  const start = Math.floor((p.number - 1) / 10) * 10 + 1
  return `${pad(start)} – ${pad(start + 9)}`
}

export interface Line {
  text: string
  indent: number
  /** *a line like this* is set in italics */
  italic: boolean
  /** 1-based count of text lines, used to anchor marginalia. */
  n: number
}

/** Splits a body into stanzas of lines. Blank lines separate stanzas. */
export const stanzas = (body: string): Line[][] => {
  let n = 0
  return body
    .replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split('\n')
        .filter((l) => l.trim().length)
        .map((l) => {
          const lead = l.length - l.trimStart().length
          const t = l.trim()
          const it = /^\*(.+)\*$/.exec(t)
          return { text: it ? it[1] : t, italic: !!it, indent: Math.floor(lead / 2), n: ++n }
        }),
    )
    .filter((s) => s.length)
}

/** All text lines, flat. */
export const linesOf = (body: string) => stanzas(body).flat()

/** The first lines worth showing, skipping a first line that only repeats the title. */
export const openingLines = (p: Poem, count: number) => {
  const all = linesOf(p.body)
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
  const start = all.length > 1 && same(all[0].text, p.title) ? 1 : 0
  return all.slice(start, start + count)
}
