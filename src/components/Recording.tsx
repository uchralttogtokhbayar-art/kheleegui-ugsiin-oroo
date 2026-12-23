import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ui } from '../data/site'
import { duck } from '../lib/ambient'

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** The poet reading the poem aloud — files live in public/audio/. */
export function Recording({ file }: { file: string }) {
  const a = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [d, setD] = useState(0)

  useEffect(() => () => duck(false), [])

  const toggle = () => {
    const el = a.current
    if (!el) return
    if (el.paused) el.play().catch(() => undefined)
    else el.pause()
  }

  return (
    <div className="mx-auto mt-12 flex max-w-[34rem] items-center gap-4">
      <audio
        ref={a}
        src={`audio/${encodeURIComponent(file)}`}
        preload="none"
        onPlay={() => { setPlaying(true); duck(true) }}
        onPause={() => { setPlaying(false); duck(false) }}
        onEnded={() => { setPlaying(false); duck(false) }}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setD(e.currentTarget.duration)}
      />
      <button onClick={toggle} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-wine/60 text-wine transition-colors hover:bg-wine-deep hover:text-ink" aria-label={playing ? ui.listen.pause : ui.listen.play}>
        {playing ? <Pause className="h-4 w-4" strokeWidth={1.4} /> : <Play className="ml-0.5 h-4 w-4" strokeWidth={1.4} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-hand text-[20px] leading-none text-wine">{ui.listen.play}</p>
        <div className="mt-2 h-px w-full bg-ink/15">
          <div className="h-px bg-wine" style={{ width: d ? `${(t / d) * 100}%` : '0%' }} />
        </div>
      </div>
      <span className="meta shrink-0">{d ? `${fmt(t)} / ${fmt(d)}` : ''}</span>
    </div>
  )
}
