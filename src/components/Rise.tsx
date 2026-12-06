import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

/**
 * Entrance animation after Animata's "per-character rise" (animata.design/docs/text/per-character-rise, MIT):
 * each letter fades in rising from below. Values are Animata's enter phase with its runtime defaults applied:
 * 700ms × speed 0.72 ≈ 0.5s, stagger 24ms × 0.72 ≈ 17ms, travel 32px × 0.58 ≈ 18.5px, ease cubic-bezier(.2,.8,.2,1).
 * Plays once on mount (no cycling/exit).
 */
export const RISE_EASE = [0.2, 0.8, 0.2, 1] as const
export const RISE_DURATION = 0.5
export const RISE_STAGGER = 0.017
export const RISE_Y = 18.5

/** Text rising letter by letter. Words never break apart. `delay` in seconds. */
export function RiseText({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  let n = 0
  return (
    <span aria-label={text} className={className}>
      {text.split(' ').map((word, wi, words) => (
        <span key={wi} aria-hidden className="inline-block whitespace-nowrap">
          {[...word].map((ch, ci) => (
            <motion.span
              key={ci}
              className="inline-block"
              initial={{ opacity: 0, y: RISE_Y }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: RISE_DURATION, ease: RISE_EASE, delay: delay + n++ * RISE_STAGGER }}
            >
              {ch}
            </motion.span>
          ))}
          {wi < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}

/** Same rise for a whole block (carousel, dots, button…). `skip` renders it static. */
export function Rise({ delay = 0, skip = false, className, children }: { delay?: number; skip?: boolean; className?: string; children: ReactNode }) {
  if (skip) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y: RISE_Y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: RISE_DURATION, ease: RISE_EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

/** When a RiseText of `text` starting at `delay` finishes its last letter */
export const riseEnd = (text: string, delay = 0) => delay + text.replace(/ /g, '').length * RISE_STAGGER

/** Plain fade-in (opacity only) for everything that isn't the title. `delay` in seconds. */
/** Long, soft fade: slow start and a long gentle tail so the steps overlap smoothly */
export const FADE_DURATION = 1.1
export const FADE_EASE = [0.4, 0, 0.2, 1] as const
export function Fade({ delay = 0, skip = false, className, children }: { delay?: number; skip?: boolean; className?: string; children: ReactNode }) {
  if (skip) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: FADE_DURATION, ease: FADE_EASE, delay }}
    >
      {children}
    </motion.div>
  )
}
