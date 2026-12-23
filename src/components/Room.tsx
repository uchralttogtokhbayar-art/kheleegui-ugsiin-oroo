import { motion, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { href } from '../lib/router'

// ─────────────────────────────────────────────────────────────
//  THE ROOM — drawn, not photographed.
//  A desk under a lamp, letters and a notebook, rain on a night
//  window, and a clock that keeps the visitor's own time.
//  Somewhere on the desk there is a small key.
//  mx / my run from -1 to 1 and move the layers a little.
// ─────────────────────────────────────────────────────────────

const rand = (i: number, s = 1) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

export function Room({ mx, my, portrait }: { mx: MotionValue<number>; my: MotionValue<number>; portrait: boolean }) {
  const now = useNow()
  const sec = now.getSeconds()
  const min = now.getMinutes() + sec / 60
  const hr = (now.getHours() % 12) + min / 60

  const near = useTransform(mx, (v) => v * -10)
  const far = useTransform(mx, (v) => v * 6)
  const farY = useTransform(my, (v) => v * 4)

  const rain = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        x: 1162 + rand(i) * 286,
        y: 100 + rand(i, 2) * 500,
        l: 16 + rand(i, 3) * 22,
        o: 0.14 + rand(i, 4) * 0.22,
        d: 0.55 + rand(i, 5) * 0.6,
      })),
    [],
  )
  const drops = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: 1168 + rand(i, 7) * 274,
        y: 130 + rand(i, 8) * 430,
        r: 1.4 + rand(i, 9) * 2.4,
        d: 6 + rand(i, 10) * 9,
      })),
    [],
  )
  const motes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: 1300 + rand(i, 11) * 260, y: 640 + rand(i, 12) * 160, r: 0.6 + rand(i, 13) * 1.2 })), [])
  const city = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: 1165 + rand(i, 14) * 280, y: 470 + rand(i, 15) * 130, r: 2 + rand(i, 16) * 6, warm: rand(i, 17) > 0.45 })), [])

  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio={portrait ? 'xMaxYMid slice' : 'xMidYMid slice'}
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Шөнийн бүдэг гэрэлтэй өрөө: борооны дусал урсах цонх, ширээн дээр захидал, дэвтэр, үзэг, ширээний гэрэл, хананд цаг."
    >
      <defs>
        <linearGradient id="r-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0d0c" />
          <stop offset="0.7" stopColor="#161513" />
          <stop offset="1" stopColor="#100f0e" />
        </linearGradient>
        <linearGradient id="r-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a1f" />
          <stop offset="0.75" stopColor="#1b2329" />
          <stop offset="1" stopColor="#262624" />
        </linearGradient>
        <linearGradient id="r-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24180f" />
          <stop offset="1" stopColor="#0d0907" />
        </linearGradient>
        <linearGradient id="r-curtain" x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 7 }, (_, i) => (
            <stop key={i} offset={i / 6} stopColor={i % 2 ? '#1a1615' : '#0f0d0c'} />
          ))}
        </linearGradient>
        <radialGradient id="r-pool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f2c27b" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="#c98f4f" stopOpacity="0.14" />
          <stop offset="1" stopColor="#c98f4f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="r-wallglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d9a35e" stopOpacity="0.13" />
          <stop offset="1" stopColor="#d9a35e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="r-vignette" cx="0.62" cy="0.55" r="0.8">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
        <clipPath id="r-glass">
          <rect x="1160" y="100" width="290" height="512" />
        </clipPath>
        <filter id="r-blur2"><feGaussianBlur stdDeviation="2" /></filter>
        <filter id="r-blur6"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="r-blur18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>

      {/* the wall */}
      <rect width="1600" height="1000" fill="url(#r-wall)" />
      <motion.g style={{ x: far, y: farY }}>
        <ellipse cx="1460" cy="600" rx="420" ry="300" fill="url(#r-wallglow)" className="flicker" />

        {/* the clock — it keeps your time */}
        <g transform="translate(880 300)">
          <circle r="78" fill="#120f0d" />
          <circle r="72" fill="none" stroke="#5c4c35" strokeWidth="3" opacity="0.8" />
          <circle r="62" fill="#cfc4b0" opacity="0.32" />
          {Array.from({ length: 60 }, (_, i) => (
            <line key={i} x1="0" y1={i % 5 ? -57 : -52} x2="0" y2="-60" stroke="#e8dfd0" strokeOpacity={i % 5 ? 0.25 : 0.6} strokeWidth={i % 5 ? 1 : 2.4} transform={`rotate(${i * 6})`} />
          ))}
          <line x1="0" y1="8" x2="0" y2="-32" stroke="#e8dfd0" strokeOpacity="0.85" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hr * 30})`} />
          <line x1="0" y1="10" x2="0" y2="-48" stroke="#e8dfd0" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" transform={`rotate(${min * 6})`} />
          <line x1="0" y1="14" x2="0" y2="-54" stroke="#b8868c" strokeWidth="1.2" transform={`rotate(${sec * 6})`} />
          <circle r="4" fill="#b8868c" />
        </g>
        <line x1="880" y1="200" x2="880" y2="222" stroke="#2a241d" strokeWidth="2" />
      </motion.g>

      {/* the window, and the night outside it */}
      <motion.g style={{ x: far }}>
        <rect x="1140" y="80" width="330" height="552" fill="#0a0a09" />
        <rect x="1160" y="100" width="290" height="512" fill="url(#r-sky)" />
        <g clipPath="url(#r-glass)">
          <g filter="url(#r-blur6)">
            {city.map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={c.warm ? '#d7a15a' : '#8fa6b8'} opacity={0.35} />
            ))}
          </g>
          <circle cx="1410" cy="545" r="26" fill="#f2c27b" opacity="0.12" filter="url(#r-blur6)" />
          <g className="rain">
            {rain.map((r, i) => (
              <line key={i} x1={r.x} y1={r.y - 600} x2={r.x - 3} y2={r.y - 600 + r.l} stroke="#a9bccb" strokeOpacity={r.o} strokeWidth="1" style={{ animationDuration: `${r.d}s`, animationDelay: `-${rand(i, 6) * 2}s` }} />
            ))}
          </g>
          {drops.map((d, i) => (
            <circle key={i} className="drip" cx={d.x} cy={d.y} r={d.r} fill="#c9d7e1" opacity="0.32" style={{ animationDuration: `${d.d}s`, animationDelay: `-${rand(i, 18) * 10}s` }} />
          ))}
        </g>
        <rect x="1301" y="100" width="8" height="512" fill="#0a0a09" />
        <rect x="1160" y="352" width="290" height="8" fill="#0a0a09" />
        <rect x="1122" y="630" width="366" height="18" fill="#17130f" />
        {/* curtain */}
        <path d="M1060 30 L1175 30 L1168 740 L1040 740 Z" fill="url(#r-curtain)" />
        <path d="M1060 30 L1175 30 L1172 380 Q1120 420 1078 380 Z" fill="#000" opacity="0.25" />
      </motion.g>

      {/* cool light from the window, falling across the room */}
      <polygon points="1160,612 1450,612 1210,980 760,980" fill="#9fb3c2" opacity="0.035" filter="url(#r-blur18)" />

      {/* the desk */}
      <polygon points="600,760 1600,738 1600,1000 520,1000" fill="url(#r-desk)" />
      <line x1="600" y1="760" x2="1600" y2="738" stroke="#4a3526" strokeWidth="2" opacity="0.6" />
      <ellipse cx="1390" cy="842" rx="330" ry="120" fill="url(#r-pool)" className="flicker" />

      <motion.g style={{ x: near }}>
        {/* books */}
        <g transform="translate(690 700)">
          <rect x="0" y="40" width="170" height="26" fill="#2a1416" />
          <rect x="8" y="16" width="150" height="24" fill="#1d1b17" />
          <rect x="-4" y="-6" width="160" height="22" fill="#2b2620" />
          <line x1="20" y1="53" x2="150" y2="53" stroke="#8a6b3e" strokeOpacity="0.4" />
        </g>

        {/* a closed notebook */}
        <g transform="translate(905 822) rotate(-7)">
          <rect x="0" y="0" width="190" height="128" rx="3" fill="#2b1d17" />
          <rect x="0" y="0" width="190" height="128" rx="3" fill="none" stroke="#4a3426" strokeWidth="1.5" />
          <rect x="160" y="0" width="7" height="128" fill="#120c0a" />
        </g>

        {/* letters */}
        <g transform="translate(1168 790) rotate(-9)">
          <rect width="210" height="146" fill="#cfc4b0" />
        </g>
        <g transform="translate(1196 808) rotate(4)">
          <rect width="230" height="156" fill="#e8dfd0" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M22 ${28 + i * 15} q 20 -5 40 0 t 40 0 t 40 0 t ${30 + rand(i, 19) * 20} 0`} fill="none" stroke="#3a312a" strokeOpacity="0.5" strokeWidth="1.3" />
          ))}
          <rect width="230" height="156" fill="#000" opacity="0.08" />
        </g>
        {/* the envelope, sealed */}
        <g transform="translate(1340 880) rotate(-13)">
          <rect width="196" height="118" fill="#d6cab5" />
          <path d="M0 0 L98 64 L196 0" fill="none" stroke="#7a6c58" strokeWidth="1.2" />
          <circle cx="98" cy="64" r="13" fill="#683d42" />
          <circle cx="98" cy="64" r="8" fill="none" stroke="#8c5a60" strokeWidth="1" />
        </g>
        {/* the pen */}
        <g transform="translate(1250 905) rotate(-22)">
          <rect x="0" y="-4" width="150" height="8" rx="4" fill="#0b0a09" />
          <rect x="150" y="-2.5" width="22" height="5" fill="#b08d4f" />
          <rect x="30" y="-4" width="5" height="8" fill="#b08d4f" opacity="0.8" />
        </g>

        {/* the lamp */}
        <g>
          <polygon points="1468,660 1592,660 1574,700 1486,700" fill="#f5d79e" opacity="0.18" filter="url(#r-blur6)" className="flicker" />
          <rect x="1525" y="700" width="8" height="118" fill="#2a2116" />
          <ellipse cx="1529" cy="822" rx="44" ry="10" fill="#2a2116" />
          <path d="M1462 702 Q1530 640 1598 702 Z" fill="#1d2a22" />
          <path d="M1462 702 L1598 702" stroke="#b08d4f" strokeWidth="3" />
          <ellipse cx="1530" cy="704" rx="62" ry="6" fill="#f7dca8" opacity="0.65" filter="url(#r-blur2)" className="flicker" />
        </g>

        {/* dust in the lamplight */}
        {motes.map((m, i) => (
          <circle key={i} className="dust" cx={m.x} cy={m.y} r={m.r} fill="#f3dcb4" style={{ animationDelay: `-${rand(i, 20) * 12}s`, animationDuration: `${14 + (i % 5) * 3}s` }} />
        ))}

        {/* a small key — for those who look closely */}
        <a href={href.secret} aria-label="Жижиг түлхүүр" className="cursor-pointer">
          <g transform="translate(1468 952) rotate(24)" className="group">
            <circle r="34" fill="transparent" />
            <circle cx="-10" cy="0" r="9" fill="none" stroke="#a48450" strokeWidth="3.5" />
            <rect x="-1" y="-2" width="34" height="4" fill="#a48450" />
            <rect x="24" y="2" width="4" height="7" fill="#a48450" />
            <rect x="30" y="2" width="3" height="5" fill="#a48450" />
            <circle className="glint" cx="-14" cy="-6" r="2.2" fill="#fff6df" />
          </g>
        </a>
      </motion.g>

      <rect width="1600" height="1000" fill="url(#r-vignette)" pointerEvents="none" />
    </svg>
  )
}
