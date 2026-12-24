// Reads poems/*.txt — the poet's own format — into poems.
// The same code runs in the browser and in vite.config.ts, which checks
// the file before every build and explains mistakes in Mongolian.
//
//   52. Шүлгийн нэр          ← "number. title" starts a poem
//   #Хайр #санах             ← optional hashtags (category, moods, #ноорог, #2024-05-01)
//   @4 захын тэмдэглэл        ← optional margin notes
//   Шүлгийн мөрүүд…          ← the poem; a blank line starts a new stanza

import { CATEGORIES, LETTER_GROUPS, MOOD_IDS, type Category, type LetterGroup, type Marginalia, type MoodId, type Poem } from '../data/types'

const TITLE = /^(\d{1,4})\.\s+(\S.*)$/
const norm = (s: string) => s.trim().toLowerCase().replace(/[_\s]+/g, ' ')

export interface Parsed {
  poems: Poem[]
  /** Poems marked #ноорог — kept out of the book. */
  drafts: number
  errors: string[]
}

export function parseCollection(file: string, raw: string): Parsed {
  const lines = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  const errors: string[] = []
  const poems: Poem[] = []
  let drafts = 0

  // group lines into poems; anything before the first "1. title" is the file's own notes
  const blocks: { n: number; title: string; at: number; lines: string[] }[] = []
  lines.forEach((l, i) => {
    const m = l.match(TITLE)
    if (m) blocks.push({ n: Number(m[1]), title: m[2].trim(), at: i + 1, lines: [] })
    else blocks.at(-1)?.lines.push(l)
  })

  for (const b of blocks) {
    const where = `${file}, ${b.at}-р мөр (${b.n}. ${b.title})`
    let rest = [...b.lines]
    while (rest.length && !rest[0].trim()) rest.shift()

    // hashtags
    let category: Category | undefined
    const moods: MoodId[] = []
    let date: string | undefined
    let draft = false
    let featured = false
    let leftover = false
    let letter: LetterGroup | undefined
    let audio: string | undefined
    let film: string | undefined
    if (rest[0]?.trim().startsWith('#')) {
      for (const tag of rest.shift()!.trim().split(/\s+/)) {
        const t = tag.replace(/^#+/, '')
        if (!t) continue
        const cat = CATEGORIES.find((c) => norm(c) === norm(t))
        const mood = MOOD_IDS.find((m) => m === norm(t))
        const group = LETTER_GROUPS.find((g) => norm(g.id) === norm(t))
        const sound = /^(аудио|audio|дуу):(.+)$/i.exec(t)
        const movie = /^(кино|film):([a-z0-9-]+)$/i.exec(t)
        if (cat) category = cat
        else if (group) letter = group.id
        else if (sound) audio = sound[2]
        else if (movie) film = movie[2]
        else if (/^(үлдсэн|leftover)$/i.test(t)) leftover = true
        else if (mood) moods.push(mood)
        else if (/^(ноорог|draft)$/i.test(t)) draft = true
        else if (/^(шилдэг|best)$/i.test(t)) featured = true
        else if (/^\d{4}-\d{2}-\d{2}$/.test(t)) date = t
        else errors.push(`${where}: "#${t}" гэсэн тэмдэг танигдсангүй. Ангилал: ${CATEGORIES.map((c) => '#' + c.replace(/ /g, '_')).join(' ')} · Сэтгэл: ${MOOD_IDS.map((m) => '#' + m).join(' ')} · Захидал: ${LETTER_GROUPS.map((g) => '#' + g.id.replace(/ /g, '_')).join(' ')} · #шилдэг #үлдсэн #ноорог #аудио:нэр.mp3 #кино:нэр`)
      }
    }

    // margin notes
    const notes: { line: number; text: string }[] = []
    while (rest[0]?.trim().startsWith('@')) {
      const m = rest.shift()!.trim().match(/^@(\d+)\s+(.+)$/)
      if (m) notes.push({ line: Number(m[1]), text: m[2] })
      else errors.push(`${where}: тэмдэглэл "@4 текст" хэлбэртэй байх ёстой.`)
    }

    while (rest.length && !rest.at(-1)!.trim()) rest.pop()
    rest = rest.map((l) => l.replace(/\s+$/, ''))
    const body = rest.join('\n')
    const textLines = rest.filter((l) => l.trim())

    if (draft) {
      drafts++
      continue
    }
    if (!textLines.length) errors.push(`${where}: шүлгийн мөр алга.`)
    if (poems.some((p) => p.number === b.n)) errors.push(`${where}: ${b.n} гэсэн дугаар хоёр удаа байна.`)

    const marginalia: Marginalia[] = notes.map((n, i) => {
      if (n.line < 1 || n.line > textLines.length) errors.push(`${where}: @${n.line} тэмдэглэл — шүлэг ${textLines.length} мөртэй.`)
      return { line: n.line, text: n.text, side: i % 2 ? 'left' : 'right', ink: (['wine', 'pencil', 'olive'] as const)[i % 3] }
    })

    // the index shows the opening, skipping a first line that only repeats the title
    const opening = textLines.map((l) => l.trim().replace(/^\*(.+)\*$/, '$1'))
    const start = norm(opening[0] ?? '') === norm(b.title) && opening.length > 1 ? 1 : 0
    const intro = opening.slice(start, start + 2).join(' / ') + (opening.length > start + 2 ? ' …' : '')

    poems.push({
      slug: String(b.n),
      number: b.n,
      title: b.title,
      date,
      category,
      moods,
      intro,
      body,
      marginalia,
      lang: 'mn',
      featured,
      letter,
      leftover,
      audio,
      film,
    })
  }

  return { poems, drafts, errors }
}
