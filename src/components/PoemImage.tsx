import { motion } from 'framer-motion'
import { Download, Share2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { site, ui } from '../data/site'
import type { Poem } from '../data/types'
import { linesOf, pad, stanzas, type Line } from '../lib/book'

// ─────────────────────────────────────────────────────────────
//  Шүлгийг зураг болгох — draws the poem (or a few of its lines)
//  onto a canvas as a printed page, ready for Instagram or a story.
// ─────────────────────────────────────────────────────────────

const SIZES = {
  post: { w: 1080, h: 1350 },
  story: { w: 1080, h: 1920 },
  square: { w: 1080, h: 1080 },
} as const
type Size = keyof typeof SIZES

const THEMES = {
  paper: { bg: '#EAE4D8', ink: '#211F1C', soft: 'rgba(33,31,28,0.55)', accent: '#713C42', grain: 0.09, multiply: false },
  ink: { bg: '#1F1D1A', ink: '#EAE4D8', soft: 'rgba(234,228,216,0.55)', accent: '#C9A29A', grain: 0.09, multiply: false },
  wine: { bg: '#5E2F35', ink: '#F1ECE2', soft: 'rgba(241,236,226,0.6)', accent: '#E3C9A8', grain: 0.09, multiply: false },
} as const
type Theme = keyof typeof THEMES

const SERIF = '"EB Garamond", Georgia, serif'
const DISPLAY = '"Cormorant Garamond", "EB Garamond", Georgia, serif'
const SANS = '"Inter Tight", Arial, sans-serif'
const HAND = 'Caveat, cursive'

async function fontsReady() {
  const sample = 'Өө Үү Аа'
  await Promise.all(
    [`400 40px ${SERIF}`, `italic 400 40px ${SERIF}`, `300 40px ${DISPLAY}`, `italic 400 40px ${DISPLAY}`, `500 20px ${SANS}`, `400 30px ${HAND}`].map((f) =>
      document.fonts.load(f, sample).catch(() => undefined),
    ),
  )
}

let grainTile: HTMLCanvasElement | undefined
function grain() {
  if (grainTile) return grainTile
  const c = document.createElement('canvas')
  c.width = c.height = 220
  const g = c.getContext('2d')!
  const img = g.createImageData(220, 220)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  return (grainTile = c)
}

/** Breaks one verse line into rows that fit; continuation rows get a hanging indent. */
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ')
  const rows: string[] = []
  let row = ''
  for (const w of words) {
    const t = row ? `${row} ${w}` : w
    if (g.measureText(t).width > max && row) {
      rows.push(row)
      row = w
    } else row = t
  }
  rows.push(row)
  return rows
}

function draw(canvas: HTMLCanvasElement, poem: Poem, picked: Line[][], size: Size, theme: Theme) {
  const { w, h } = SIZES[size]
  const T = THEMES[theme]
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')!

  // paper
  g.fillStyle = T.bg
  g.fillRect(0, 0, w, h)
  const vg = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75)
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, theme === 'paper' ? 'rgba(80,60,40,0.18)' : 'rgba(0,0,0,0.35)')
  g.fillStyle = vg
  g.fillRect(0, 0, w, h)

  const mx = 120
  const inner = w - mx * 2
  const top = size === 'story' ? 260 : 130
  const bottom = size === 'story' ? 240 : 120

  // head: № and theme
  g.fillStyle = T.soft
  g.font = `500 22px ${SANS}`
  g.textBaseline = 'alphabetic'
  const head = `№ ${pad(poem.number)}${poem.category ? '   ·   ' + poem.category.toUpperCase() : ''}`
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '4px'
  g.fillText(head, mx, top)
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px'

  // title
  g.fillStyle = T.ink
  let titleSize = size === 'square' ? 64 : 76
  g.font = `300 ${titleSize}px ${DISPLAY}`
  let titleRows = wrap(g, poem.title, inner)
  while (titleRows.length > 2 && titleSize > 44) {
    titleSize -= 4
    g.font = `300 ${titleSize}px ${DISPLAY}`
    titleRows = wrap(g, poem.title, inner)
  }
  let y = top + 40
  for (const r of titleRows) {
    y += titleSize * 1.02
    g.fillText(r, mx - 3, y)
  }
  y += 34
  g.fillStyle = T.accent
  g.fillRect(mx, y, 64, 2)
  y += 26

  // the verse — shrink until it fits the page
  const footY = h - bottom
  const room = footY - y - 70
  let fs = size === 'square' ? 40 : 44
  let layout: { text: string; x: number; italic: boolean; gap: boolean }[] = []
  for (; fs >= 20; fs -= 1) {
    layout = []
    const lh = fs * 1.62
    let used = 0
    picked.forEach((st, si) => {
      st.forEach((l, li) => {
        g.font = `${l.italic ? 'italic ' : ''}400 ${fs}px ${SERIF}`
        const indent = l.indent * fs * 1.6
        wrap(g, l.text, inner - indent - fs * 1.2).forEach((row, ri) => {
          layout.push({ text: row, x: mx + indent + (ri ? fs * 1.2 : 0), italic: l.italic, gap: si > 0 && li === 0 && ri === 0 })
          used += lh + (si > 0 && li === 0 && ri === 0 ? fs * 0.9 : 0)
        })
      })
    })
    if (used <= room) break
  }
  const lh = fs * 1.62
  g.fillStyle = T.ink
  for (const r of layout) {
    if (r.gap) y += fs * 0.9
    y += lh
    g.font = `${r.italic ? 'italic ' : ''}400 ${fs}px ${SERIF}`
    g.fillText(r.text, r.x, y)
  }

  // foot: the book
  g.fillStyle = T.soft
  g.fillRect(mx, footY - 46, inner, 1)
  g.font = `italic 400 30px ${DISPLAY}`
  g.fillStyle = T.ink
  g.fillText(site.title, mx, footY)
  // signature: name, then the Instagram handle after it
  g.textAlign = 'right'
  let right = w - mx
  if (site.instagram) {
    g.font = `500 22px ${SANS}`
    g.fillStyle = T.soft
    g.fillText(site.instagram, right, footY)
    right -= g.measureText(site.instagram).width + 18
  }
  if (site.author) {
    g.font = `400 36px ${HAND}`
    g.fillStyle = T.accent
    g.fillText(site.author, right, footY + 2)
  }
  g.textAlign = 'left'

  // film grain
  g.save()
  g.globalAlpha = T.grain
  g.globalCompositeOperation = T.multiply ? 'multiply' : 'soft-light'
  g.fillStyle = g.createPattern(grain(), 'repeat')!
  g.fillRect(0, 0, w, h)
  g.restore()
}

// downloads: the artifact frame offers its own save; on GitHub Pages a plain link works
type Downloads = { save: (r: { filename: string; data: Blob }) => Promise<unknown> }
const claudeUse = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude?.use

export function PoemImage({ poem, onClose }: { poem: Poem; onClose: () => void }) {
  const all = useMemo(() => linesOf(poem.body), [poem])
  const [size, setSize] = useState<Size>('post')
  const [theme, setTheme] = useState<Theme>('paper')
  const [from, setFrom] = useState(1)
  const [to, setTo] = useState(Math.min(all.length, all.length <= 16 ? all.length : 8))
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const blob = useRef<Blob | null>(null)
  const canvas = useRef<HTMLCanvasElement>(document.createElement('canvas'))
  const dl = useRef<Promise<Downloads | null> | null>(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    dl.current = claudeUse ? (claudeUse('downloads') as Promise<Downloads | null>).catch(() => null) : Promise.resolve(null)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    let alive = true
    const a = Math.min(from, to)
    const b = Math.max(from, to)
    const picked = stanzas(poem.body)
      .map((st) => st.filter((l) => l.n >= a && l.n <= b))
      .filter((st) => st.length)
    fontsReady().then(() => {
      if (!alive) return
      draw(canvas.current, poem, picked, size, theme)
      canvas.current.toBlob((b) => {
        if (!alive || !b) return
        blob.current = b
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old)
          return URL.createObjectURL(b)
        })
      }, 'image/png')
    })
    return () => {
      alive = false
    }
  }, [poem, from, to, size, theme])

  const filename = `shuleg-${pad(poem.number)}.png`

  const save = async () => {
    if (!blob.current) return
    setNote('')
    const d = await Promise.race([dl.current, new Promise<null>((r) => setTimeout(() => r(null), 1500))])
    if (d) {
      try {
        await d.save({ filename, data: blob.current })
        setNote(ui.image.saved)
      } catch {
        setNote(ui.image.holdToSave)
      }
      return
    }
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const file = blob.current ? new File([blob.current], filename, { type: 'image/png' }) : null
  const canShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  const share = async () => {
    if (!file) return
    try {
      await navigator.share({ files: [file], title: poem.title })
    } catch {
      /* the viewer closed the sheet */
    }
  }

  const opts = all.map((l) => ({ n: l.n, label: `${l.n}. ${l.text.length > 34 ? l.text.slice(0, 34) + '…' : l.text}` }))

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[70] overflow-y-auto bg-paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      role="dialog"
      aria-label={ui.image.title}
    >
      <div className="paper-texture !absolute" aria-hidden />
      <div className="relative mx-auto grid min-h-full max-w-[1180px] gap-10 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-16 lg:py-12">
        <div className="flex items-center justify-between lg:col-span-2">
          <p className="label">{ui.image.title}</p>
          <button onClick={onClose} className="label flex min-h-[44px] items-center gap-2 text-ink hover:text-wine">
            <X className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden />
            {ui.nav.close}
          </button>
        </div>

        <div className="flex justify-center">
          {url ? (
            <img src={url} alt={poem.title} className="print-edge max-h-[72vh] w-auto max-w-full object-contain" style={{ aspectRatio: `${SIZES[size].w}/${SIZES[size].h}` }} />
          ) : (
            <div className="grid aspect-[4/5] w-full max-w-md place-items-center font-hand text-2xl text-wine">…</div>
          )}
        </div>

        <div className="space-y-8 pb-10 lg:pb-0">
          <Choice label={ui.image.size} value={size} set={setSize} options={[['post', ui.image.post], ['story', ui.image.story], ['square', ui.image.square]]} />
          <Choice label={ui.image.color} value={theme} set={setTheme} options={[['paper', ui.image.paper], ['ink', ui.image.ink], ['wine', ui.image.wine]]} />

          <div>
            <p className="label mb-3">{ui.image.lines}</p>
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
              <span className="meta">{ui.image.from}</span>
              <select value={from} onChange={(e) => setFrom(Number(e.target.value))} className="min-h-[44px] w-full border-b border-ink/25 bg-transparent font-serif text-[16px] outline-none focus:border-wine">
                {opts.map((o) => <option key={o.n} value={o.n}>{o.label}</option>)}
              </select>
              <span className="meta">{ui.image.to}</span>
              <select value={to} onChange={(e) => setTo(Number(e.target.value))} className="min-h-[44px] w-full border-b border-ink/25 bg-transparent font-serif text-[16px] outline-none focus:border-wine">
                {opts.map((o) => <option key={o.n} value={o.n}>{o.label}</option>)}
              </select>
            </div>
            <button onClick={() => { setFrom(1); setTo(all.length) }} className="label ink-link mt-3 min-h-[44px] text-ink/70">
              {ui.image.whole(all.length)}
            </button>
          </div>

          <div className="space-y-3">
            <button onClick={save} disabled={!url} className="flex min-h-[52px] w-full items-center justify-center gap-3 bg-ink px-6 font-sans text-[12px] uppercase tracking-[0.24em] text-paper transition-colors hover:bg-wine disabled:opacity-40">
              <Download className="h-4 w-4" strokeWidth={1.4} aria-hidden />
              {ui.image.download}
            </button>
            {canShare && (
              <button onClick={share} className="flex min-h-[52px] w-full items-center justify-center gap-3 border border-ink/30 px-6 font-sans text-[12px] uppercase tracking-[0.24em] text-ink transition-colors hover:border-wine hover:text-wine">
                <Share2 className="h-4 w-4" strokeWidth={1.4} aria-hidden />
                {ui.image.share}
              </button>
            )}
            <p className="font-hand text-[19px] leading-tight text-wine">{note || ui.image.holdToSave}</p>
          </div>
        </div>
      </div>
    </motion.div>,
    document.body,
  )
}

function Choice<T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <div>
      <p className="label mb-3">{label}</p>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {options.map(([v, l]) => (
          <button key={v} onClick={() => set(v)} aria-pressed={value === v} className={`min-h-[44px] font-display text-[22px] transition-colors ${value === v ? 'italic text-wine' : 'text-ink/60 hover:text-ink'}`}>
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}
