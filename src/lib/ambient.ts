// ─────────────────────────────────────────────────────────────
//  The sound of the room — made in the browser with Web Audio,
//  so there are no sound files to download. Nothing plays until
//  the visitor turns a sound on.
// ─────────────────────────────────────────────────────────────

export type Layer = 'rain' | 'wind' | 'vinyl' | 'clock' | 'piano'
export const LAYERS: Layer[] = ['rain', 'wind', 'vinyl', 'clock', 'piano']

type Running = { stop: () => void }

let ctx: AudioContext | null = null
let master: GainNode | null = null
let reverb: ConvolverNode | null = null
const running = new Map<Layer, Running>()
let volume = 0.7
let ducked = false

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = volume
    master.connect(ctx.destination)
    // a small room's reverb, from decaying noise
    reverb = ctx.createConvolver()
    const len = ctx.sampleRate * 2.6
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    reverb.buffer = ir
    const wet = ctx.createGain()
    wet.gain.value = 0.35
    reverb.connect(wet).connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(c: AudioContext, seconds: number, color: 'white' | 'pink' | 'brown') {
  const len = Math.floor(c.sampleRate * seconds)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, last = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    if (color === 'white') d[i] = w
    else if (color === 'pink') {
      b0 = 0.99765 * b0 + w * 0.099
      b1 = 0.963 * b1 + w * 0.2965
      b2 = 0.57 * b2 + w * 1.0526
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16
    } else {
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.5
    }
  }
  return buf
}

/** A gain node that fades in now and can fade out on stop. */
function fader(c: AudioContext, level: number) {
  const g = c.createGain()
  g.gain.setValueAtTime(0, c.currentTime)
  g.gain.linearRampToValueAtTime(level, c.currentTime + 2.5)
  g.connect(master!)
  return {
    g,
    out: (after: () => void) => {
      const t = c.currentTime
      g.gain.cancelScheduledValues(t)
      g.gain.setValueAtTime(g.gain.value, t)
      g.gain.linearRampToValueAtTime(0, t + 1.2)
      window.setTimeout(after, 1300)
    },
  }
}

function loop(c: AudioContext, buf: AudioBuffer) {
  const s = c.createBufferSource()
  s.buffer = buf
  s.loop = true
  s.start()
  return s
}

const makers: Record<Layer, (c: AudioContext) => Running> = {
  rain(c) {
    const f = fader(c, 0.55)
    const src = loop(c, noise(c, 6, 'pink'))
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1400
    bp.Q.value = 0.4
    const hs = c.createBiquadFilter()
    hs.type = 'lowpass'
    hs.frequency.value = 6000
    src.connect(bp).connect(hs).connect(f.g)
    // drops on the glass
    const drops = c.createBiquadFilter()
    drops.type = 'bandpass'
    drops.frequency.value = 2600
    drops.Q.value = 3
    drops.connect(f.g)
    const hit = noise(c, 0.03, 'white')
    const t = window.setInterval(() => {
      for (let i = 0; i < 3; i++) {
        if (Math.random() > 0.5) continue
        const s = c.createBufferSource()
        s.buffer = hit
        s.playbackRate.value = 0.6 + Math.random()
        const g = c.createGain()
        g.gain.value = 0.15 + Math.random() * 0.35
        s.connect(g).connect(drops)
        s.start(c.currentTime + Math.random() * 0.25)
      }
    }, 250)
    return { stop: () => f.out(() => { window.clearInterval(t); src.stop() }) }
  },

  wind(c) {
    const f = fader(c, 0.35)
    const src = loop(c, noise(c, 8, 'brown'))
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 420
    lp.Q.value = 2
    const lfo = c.createOscillator()
    lfo.frequency.value = 0.07
    const depth = c.createGain()
    depth.gain.value = 260
    lfo.connect(depth).connect(lp.frequency)
    lfo.start()
    src.connect(lp).connect(f.g)
    return { stop: () => f.out(() => { src.stop(); lfo.stop() }) }
  },

  vinyl(c) {
    const f = fader(c, 0.5)
    // hiss
    const hiss = loop(c, noise(c, 4, 'white'))
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 3500
    const hg = c.createGain()
    hg.gain.value = 0.025
    hiss.connect(hp).connect(hg).connect(f.g)
    // crackle: sparse clicks, baked into a loop
    const len = c.sampleRate * 5
    const buf = c.createBuffer(1, len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < 260; i++) {
      const at = Math.floor(Math.random() * (len - 200))
      const amp = (Math.random() * 0.8 + 0.2) * (Math.random() > 0.92 ? 1 : 0.35)
      for (let k = 0; k < 40; k++) d[at + k] += (Math.random() * 2 - 1) * amp * Math.exp(-k / 6)
    }
    const crackle = loop(c, buf)
    const cl = c.createBiquadFilter()
    cl.type = 'highpass'
    cl.frequency.value = 900
    const cg = c.createGain()
    cg.gain.value = 0.35
    crackle.connect(cl).connect(cg).connect(f.g)
    return { stop: () => f.out(() => { hiss.stop(); crackle.stop() }) }
  },

  clock(c) {
    const f = fader(c, 0.45)
    const click = noise(c, 0.012, 'white')
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 6
    bp.connect(f.g)
    let n = 0
    const tick = () => {
      const s = c.createBufferSource()
      s.buffer = click
      bp.frequency.setValueAtTime(n++ % 2 ? 2100 : 2700, c.currentTime)
      s.connect(bp)
      s.start()
    }
    tick()
    const t = window.setInterval(tick, 1000)
    return { stop: () => f.out(() => window.clearInterval(t)) }
  },

  piano(c) {
    const f = fader(c, 0.4)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 2200
    lp.connect(f.g)
    lp.connect(reverb!)
    // A minor pentatonic, low and slow
    const notes = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33]
    let alive = true
    let t = 0
    const play = () => {
      if (!alive) return
      const now = c.currentTime
      const chord = Math.random() > 0.7 ? 2 : 1
      for (let k = 0; k < chord; k++) {
        const hz = notes[Math.floor(Math.random() * notes.length)] * (k ? 0.5 : 1)
        const g = c.createGain()
        g.gain.setValueAtTime(0, now)
        g.gain.linearRampToValueAtTime(0.22, now + 0.015)
        g.gain.exponentialRampToValueAtTime(0.0008, now + 4.5)
        g.connect(lp)
        for (const [mult, amp, type] of [[1, 1, 'triangle'], [2, 0.25, 'sine'], [3, 0.08, 'sine']] as const) {
          const o = c.createOscillator()
          o.type = type
          o.frequency.value = hz * mult
          const og = c.createGain()
          og.gain.value = amp
          o.connect(og).connect(g)
          o.start(now)
          o.stop(now + 4.6)
        }
      }
      t = window.setTimeout(play, 2600 + Math.random() * 4200)
    }
    play()
    return { stop: () => { alive = false; window.clearTimeout(t); f.out(() => undefined) } }
  },
}

export function setLayer(layer: Layer, on: boolean) {
  if (on && !running.has(layer)) running.set(layer, makers[layer](audio()))
  if (!on && running.has(layer)) {
    running.get(layer)!.stop()
    running.delete(layer)
  }
}

export const isOn = (layer: Layer) => running.has(layer)

export function stopAll() {
  for (const l of [...running.keys()]) setLayer(l, false)
}

export function setVolume(v: number) {
  volume = v
  if (master && ctx) master.gain.setTargetAtTime(ducked ? v * 0.25 : v, ctx.currentTime, 0.2)
}

/** Quiets the room while the poet's own recording plays. */
export function duck(on: boolean) {
  ducked = on
  setVolume(volume)
}
