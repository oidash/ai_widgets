import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type Transition } from 'motion/react'
import type { WidgetSpec } from '@/data/types'
import { WidgetView, WIDGET_SIZE } from './WidgetView'
import { GlassFace, TiltCard } from './GlassPlaceholder'

/** Generate flow's floating card: a medium (horizontal) widget at ~96%. The placeholder AND the generated
 *  widget use exactly this box, so the widget keeps the placeholder's size, place and float. */
export const FLOAT = { w: 350, h: Math.round((350 * WIDGET_SIZE.M.h) / WIDGET_SIZE.M.w), radius: 21 }

/**
 * The widget at the top of the chat, and how it changes on every request:
 *   1. a prompt is sent → the widget steps out and a placeholder of the same size takes its place
 *   2. the AI is done   → the placeholder steps out and the updated widget comes in
 * Every change goes through here, so the final animation (Daria will send it) only replaces
 * the three motion presets below: PLACEHOLDER, WIDGET_IN and WIDGET_OUT.
 */
const SPRING: Transition = { type: 'spring', stiffness: 260, damping: 26 }

/** Placeholder appearing / leaving */
const PLACEHOLDER = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 1.02, transition: { duration: 0.2, ease: 'easeIn' } },
} as const

/** Updated widget arriving */
const WIDGET_IN = {
  initial: { opacity: 0, scale: 0.9, filter: 'blur(8px)' },
  animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: SPRING },
} as const

/** Old widget leaving when a request starts */
const WIDGET_OUT = { exit: { opacity: 0, scale: 0.96, filter: 'blur(4px)', transition: { duration: 0.2, ease: 'easeIn' } } } as const

export function WidgetStage({ spec, scale, busy, empty = false, floating = false, onClick }: {
  spec: WidgetSpec
  scale: number
  busy: boolean
  /** Nothing generated yet (Generate flow before the first prompt): show the placeholder, still */
  empty?: boolean
  /** Generate flow: everything lives on the big floating card (FLOAT box, idle float + tilt) */
  floating?: boolean
  onClick?: () => void
}) {
  // A new revision each time a request finishes, so the widget re-enters even if the spec looks the same
  const [rev, setRev] = useState(0)
  const wasBusy = useRef(busy)
  useEffect(() => {
    if (wasBusy.current && !busy) setRev((r) => r + 1)
    wasBusy.current = busy
  }, [busy])

  if (floating) {
    // One card that never leaves: the glass face while empty / building, then the widget itself on the
    // same card, so it keeps floating and tilting exactly like the placeholder did
    const fit = Math.min(FLOAT.w / WIDGET_SIZE[spec.size].w, FLOAT.h / WIDGET_SIZE[spec.size].h)
    const glass = empty || busy
    return (
      <TiltCard width={FLOAT.w} height={FLOAT.h} radius={FLOAT.radius} onClick={glass ? undefined : onClick}>
        {(tilt) => (
          <AnimatePresence initial={false}>
            {glass ? (
              <motion.div key="glass" className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.35 } }}>
                <GlassFace {...tilt} radius={FLOAT.radius} label={busy ? 'Building your widget…' : undefined} blinking={busy} />
              </motion.div>
            ) : (
              <motion.div key={`widget-${rev}`} className="absolute inset-0 grid place-items-center" {...WIDGET_IN} {...WIDGET_OUT}>
                <WidgetView spec={spec} scale={fit} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </TiltCard>
    )
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {busy ? (
        <motion.div key="placeholder" {...PLACEHOLDER}>
          <WidgetPlaceholder size={spec.size} scale={scale} sweep={busy} />
        </motion.div>
      ) : (
        <motion.div key={`widget-${rev}`} {...WIDGET_IN} {...WIDGET_OUT}>
          <WidgetView spec={spec} scale={scale} onClick={onClick} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Same footprint and corner radius as the widget: a soft grey tile with a light sweeping across it */
function WidgetPlaceholder({ size, scale, sweep }: { size: WidgetSpec['size']; scale: number; sweep: boolean }) {
  const { w, h } = WIDGET_SIZE[size]
  return (
    <div
      aria-label={sweep ? 'Updating widget' : 'Your widget will appear here'}
      style={{ width: w * scale, height: h * scale, borderRadius: 22 * scale }}
      className="relative shrink-0 overflow-hidden bg-neutral-100 shadow-xl shadow-black/5"
    >
      {sweep && <motion.div
        aria-hidden
        className="absolute inset-y-0 w-2/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
        initial={{ x: '-100%' }}
        animate={{ x: '250%' }}
        transition={{ duration: 1.3, ease: 'easeInOut', repeat: Infinity }}
      />}
    </div>
  )
}
