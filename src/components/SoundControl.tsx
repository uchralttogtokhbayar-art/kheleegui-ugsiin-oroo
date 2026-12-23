import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ui } from '../data/site'
import { LAYERS, setLayer, setVolume, stopAll, type Layer } from '../lib/ambient'

/** A small control in the corner. Off until the visitor chooses a sound. */
export function SoundControl({ hidden }: { hidden?: boolean }) {
  const [open, setOpen] = useState(false)
  const [on, setOn] = useState<Record<Layer, boolean>>({ rain: false, wind: false, vinyl: false, clock: false, piano: false })
  const [vol, setVol] = useState(0.7)
  const box = useRef<HTMLDivElement>(null)
  const any = Object.values(on).some(Boolean)

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', away)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  const toggle = (l: Layer) => {
    const next = !on[l]
    try {
      setLayer(l, next)
      setOn((s) => ({ ...s, [l]: next }))
    } catch {
      /* audio unavailable */
    }
  }

  const labels: Record<Layer, string> = { rain: ui.sound.rain, wind: ui.sound.wind, vinyl: ui.sound.vinyl, clock: ui.sound.clock, piano: ui.sound.piano }

  return (
    <div ref={box} className={`fixed bottom-4 left-4 z-50 transition-opacity duration-700 sm:bottom-6 sm:left-6 ${hidden ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35 }}
            className="mb-3 w-[250px] border border-ink/15 bg-paper-light/95 p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]"
            role="dialog"
            aria-label={ui.sound.title}
          >
            <p className="label">{ui.sound.title}</p>
            <ul className="mt-3">
              {LAYERS.map((l) => (
                <li key={l}>
                  <button onClick={() => toggle(l)} aria-pressed={on[l]} className="flex min-h-[40px] w-full items-center justify-between gap-3 text-left font-display text-[19px]">
                    <span className={on[l] ? 'italic text-ink' : 'text-ink/55'}>{labels[l]}</span>
                    <span className={`h-2 w-2 rounded-full transition-colors ${on[l] ? 'bg-wine' : 'bg-ink/15'}`} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <label className="mt-3 block">
              <span className="sr-only">{ui.sound.volume}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={vol}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setVol(v)
                  setVolume(v)
                }}
                className="h-11 w-full accent-[#b8868c]"
              />
            </label>
            {any && (
              <button onClick={() => { stopAll(); setOn({ rain: false, wind: false, vinyl: false, clock: false, piano: false }) }} className="label ink-link mt-1 min-h-[36px]">
                {ui.sound.off}
              </button>
            )}
            <p className="mt-2 font-hand text-[16px] text-ink/40">{ui.sound.note}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-[44px] items-center gap-2 border border-ink/15 bg-paper/80 px-3 font-sans text-[10.5px] uppercase tracking-[0.2em] text-ink/70 backdrop-blur-[2px] transition-colors hover:text-ink">
        {any ? <Volume2 className="h-3.5 w-3.5 text-wine" strokeWidth={1.4} aria-hidden /> : <VolumeX className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden />}
        {ui.sound.open}
      </button>
    </div>
  )
}
