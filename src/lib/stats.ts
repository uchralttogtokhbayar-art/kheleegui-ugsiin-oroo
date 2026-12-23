// ─────────────────────────────────────────────────────────────
//  Уншигчдын статистик (GoatCounter) ба утсан дээрх мэдэгдэл (ntfy).
//  Тохиргоо нь src/data/site.ts доторх `stats`.
//
//  • Хэн гэдгийг нь хэзээ ч илгээхгүй — зөвхөн аль хуудас, аль шүлэг.
//  • Шүлгийг 8 секундээс удаан нээлттэй байлгавал "уншиж байна" гэж тооцно,
//    нэг уншигч нэг шүлгийн тухай нэг л удаа мэдэгдэл явуулна.
//  • Сайтыг өөрөө ?me гэж нэг удаа нээвэл (…/kheleegui-ugsiin-oroo/?me)
//    тэр төхөөрөмжөөс орсныг тоолохгүй, мэдэгдэл ч явуулахгүй.
//    Буцааж асаах: ?notme
// ─────────────────────────────────────────────────────────────

import { site } from '../data/site'
import type { Poem } from '../data/types'

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  },
  set: (k: string, v: string | null) => {
    try {
      if (v === null) localStorage.removeItem(k)
      else localStorage.setItem(k, v)
    } catch {
      /* private mode */
    }
  },
}

const params = new URLSearchParams(location.search)
if (params.has('me')) store.set('unsaid-owner', '1')
if (params.has('notme')) store.set('unsaid-owner', null)

/** Only on the real site — not on localhost, not on the author's own devices. */
const live = location.protocol === 'https:' && !/^(localhost|127\.)/.test(location.hostname) && !store.get('unsaid-owner')

// ── GoatCounter ──────────────────────────────────────────────

type GC = { count: (v: { path: string; title?: string }) => void }
const queue: { path: string; title?: string }[] = []

if (live && site.stats.goatcounter) {
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://gc.zgo.at/count.js'
  s.dataset.goatcounter = `https://${site.stats.goatcounter}.goatcounter.com/count`
  s.dataset.goatcounterSettings = JSON.stringify({ no_onload: true })
  s.onload = () => queue.splice(0).forEach((v) => (window as unknown as { goatcounter?: GC }).goatcounter?.count(v))
  document.head.appendChild(s)
}

/** Counts one page view, e.g. path "/poem-27". */
export function countView(path: string, title?: string) {
  if (!live || !site.stats.goatcounter) return
  const gc = (window as unknown as { goatcounter?: GC }).goatcounter
  if (gc?.count) gc.count({ path, title })
  else queue.push({ path, title })
}

// ── ntfy: a notification on the poet's phone ─────────────────

/** Sends "someone is reading №27" once per poem per reader. */
export function notifyRead(poem: Poem) {
  const topic = site.stats.ntfyTopic
  if (!live || !topic) return
  const key = `unsaid-read-${poem.slug}`
  if (store.get(key)) return
  store.set(key, '1')
  const q = new URLSearchParams({
    title: 'Хэн нэгэн шүлэг чинь уншиж байна',
    tags: 'book',
    click: location.href,
  })
  // no-cors: a plain text POST that needs nothing back from ntfy
  fetch(`https://ntfy.sh/${encodeURIComponent(topic)}?${q}`, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    body: `№ ${String(poem.number).padStart(2, '0')} · ${poem.title}`,
  }).catch(() => undefined)
}
