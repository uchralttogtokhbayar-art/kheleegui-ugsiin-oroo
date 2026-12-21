import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { ui } from '../data/site'

/** Paper fibres underneath, film grain on top. Rendered once, for every page. */
export function Atmosphere() {
  return (
    <>
      <div className="paper-texture" aria-hidden />
      <div className="film-grain" aria-hidden />
    </>
  )
}

const ease = [0.22, 1, 0.36, 1] as const

/** Text that arrives slowly, like ink soaking into paper. */
export function Reveal({ children, delay = 0, y = 10, duration = 1.4, ...rest }: { children: ReactNode; delay?: number; y?: number; duration?: number } & HTMLMotionProps<'div'>) {
  return (
    <motion.div initial={{ opacity: 0, y, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration, delay, ease }} {...rest}>
      {children}
    </motion.div>
  )
}

/** The same, but waits until it scrolls into view. */
export function InView({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1.1, delay, ease }}>
      {children}
    </motion.div>
  )
}

/** A small stamp marking example text that is not the author's. */
export function PlaceholderStamp({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-block -rotate-2 border border-wine/50 px-2 py-[3px] font-mono text-[10px] uppercase tracking-[0.14em] text-wine/80 ${className}`} title="Загвар текст — poems/ хавтсанд өөрийн шүлгээр солино">
      {ui.placeholder}
    </span>
  )
}

/** A hand-drawn arrow, for annotations. */
export function HandArrow({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 60 30" className={className} style={flip ? { transform: 'scaleX(-1)' } : undefined} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden>
      <path d="M2 22 C 14 6, 34 4, 54 12" />
      <path d="M46 6 L 55 12 L 46 17" />
    </svg>
  )
}

/** Three stars — the old printer's pause between sections. */
export function Asterism({ className = '' }: { className?: string }) {
  return (
    <div className={`select-none text-center font-display text-lg tracking-[0.6em] text-olive/80 ${className}`} aria-hidden>
      ⁂
    </div>
  )
}
