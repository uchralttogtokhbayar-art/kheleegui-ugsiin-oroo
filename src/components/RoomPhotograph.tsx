import { motion, useTransform, type MotionValue } from 'framer-motion'

/**
 * "fig. 1 — the room, late afternoon."
 * A drawn photograph: window light falling across an empty room, a chair,
 * dust in the beam, film halation and grain. No image files are needed.
 * mx / my run from -1 to 1 and drive a gentle parallax.
 */
export function RoomPhotograph({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const lightX = useTransform(mx, (v) => v * 10)
  const lightY = useTransform(my, (v) => v * 6)
  const chairX = useTransform(mx, (v) => v * -5)
  const beamX = useTransform(mx, (v) => v * 16)

  const motes = Array.from({ length: 18 }, (_, i) => ({
    x: 150 + ((i * 97) % 290),
    y: 170 + ((i * 61) % 330),
    r: 0.7 + ((i * 7) % 10) / 9,
    d: (i * 1.7) % 12,
  }))

  return (
    <svg viewBox="0 0 600 760" className="block h-full w-full" role="img" aria-label="Үдээс хойшийн гэрэлтэй хоосон өрөө, цонхны дэргэд ганц сандал — зурсан гэрэл зураг.">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b342c" />
          <stop offset="0.72" stopColor="#2c2722" />
          <stop offset="0.72" stopColor="#25211d" />
          <stop offset="1" stopColor="#1a1715" />
        </linearGradient>
        <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6ead2" />
          <stop offset="1" stopColor="#e2c9a0" />
        </linearGradient>
        <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 9 }, (_, i) => (
            <stop key={i} offset={i / 8} stopColor="#e9d8b8" stopOpacity={i % 2 ? 0.18 : 0.42} />
          ))}
        </linearGradient>
        <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#0b0908" stopOpacity="0.72" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <filter id="softer" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12" /></filter>
        <filter id="haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
        <filter id="lens"><feGaussianBlur stdDeviation="0.7" /></filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 0 0.8  0 0 0 0.55 0" />
        </filter>
      </defs>

      <rect width="600" height="760" fill="url(#wall)" />

      {/* sheer curtain, glowing at the window edge */}
      <g filter="url(#softer)">
        <rect x="-10" y="-10" width="140" height="590" fill="url(#curtain)" />
        <rect x="-10" y="-10" width="60" height="590" fill="#f3e4c6" opacity="0.35" />
      </g>

      {/* the beam crossing the room */}
      <motion.polygon style={{ x: beamX }} points="40,90 140,60 520,300 470,470" fill="#f6ead2" opacity="0.08" filter="url(#haze)" />

      {/* window light on the back wall — four panes */}
      <motion.g style={{ x: lightX, y: lightY }}>
        <g opacity="0.5" filter="url(#haze)">
          <polygon points="260,170 470,140 485,420 270,430" fill="#c4674a" />
        </g>
        <g filter="url(#soft)" opacity="0.88">
          <polygon points="262,172 360,158 364,288 266,296" fill="url(#light)" />
          <polygon points="372,157 468,143 474,280 376,287" fill="url(#light)" />
          <polygon points="267,306 365,299 369,424 271,429" fill="url(#light)" />
          <polygon points="377,298 475,291 481,418 381,423" fill="url(#light)" />
        </g>
        {/* the same light, lying on the floor */}
        <g filter="url(#softer)" opacity="0.32">
          <polygon points="210,600 420,586 520,720 250,744" fill="#f0dfc0" />
        </g>
      </motion.g>

      {/* skirting line */}
      <rect x="0" y="545" width="600" height="3" fill="#15120f" opacity="0.55" filter="url(#lens)" />

      {/* a chair, and its long shadow */}
      <motion.g style={{ x: chairX }} filter="url(#lens)">
        <ellipse cx="150" cy="676" rx="120" ry="14" fill="#0d0b0a" opacity="0.55" filter="url(#softer)" />
        <g fill="#14110f">
          <rect x="112" y="430" width="7" height="246" rx="2" />
          <rect x="176" y="430" width="7" height="240" rx="2" />
          <rect x="112" y="440" width="71" height="10" rx="2" />
          <rect x="112" y="478" width="71" height="6" rx="2" />
          <rect x="128" y="450" width="4" height="30" />
          <rect x="146" y="450" width="4" height="30" />
          <rect x="164" y="450" width="4" height="30" />
          <path d="M100 560 L 196 560 L 204 574 L 96 574 Z" />
          <rect x="99" y="574" width="7" height="110" rx="2" />
          <rect x="192" y="574" width="7" height="104" rx="2" />
        </g>
        {/* rim light on the chair back */}
        <rect x="182" y="432" width="1.6" height="236" fill="#f0dcb8" opacity="0.55" />
      </motion.g>

      {/* dust in the beam */}
      <motion.g style={{ x: beamX }}>
        {motes.map((m, i) => (
          <circle key={i} className="dust" cx={m.x} cy={m.y} r={m.r} fill="#fbf1dc" style={{ animationDelay: `-${m.d}s`, animationDuration: `${14 + (i % 5) * 3}s` }} />
        ))}
      </motion.g>

      <rect width="600" height="760" fill="url(#vignette)" />
      <rect width="600" height="760" filter="url(#grain)" opacity="0.32" style={{ mixBlendMode: 'overlay' }} />
      {/* a faint light leak at the edge of the frame */}
      <rect x="520" y="-40" width="140" height="300" fill="#b65a3c" opacity="0.16" filter="url(#haze)" />
    </svg>
  )
}
