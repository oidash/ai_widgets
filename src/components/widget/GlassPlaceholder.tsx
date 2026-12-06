import { useEffect, useRef, type PointerEvent } from 'react'
import { BorderBeam } from 'border-beam'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useAnimationFrame, useReducedMotion, type MotionValue } from 'motion/react'

/**
 * Empty widget before the first prompt (Generate flow): a large horizontal iOS-style glass placeholder
 * that floats and catches the light, after the big card on FOIL (dennougorilla.github.io/foil, MIT):
 *  - idle float: the card slowly leans, rx = sin(0.8t)·3.4°, ry = cos(0.7t)·4.6° (FOIL's idle pose)
 *  - the finger/pointer tilts it further (springy, up to ~20°/17°, FOIL's 0.35/0.3 rad)
 *  - a soft light spot and a faint holographic band move with the tilt, so the reflection "slides"
 *  - the caption is debossed into the glass (dark inner edge on top, light edge below)
 *
 * The floating card itself, shared by the empty glass placeholder and the generated widget (Generate flow),
 * so the widget keeps exactly the placeholder's size, place and motion: idle float + pointer tilt.
 * `children` gets the live tilt so a face (the glass) can move its reflections with it.
 */
export function TiltCard({ width, height, radius, onClick, children }: {
  width: number
  height: number
  radius: number
  onClick?: () => void
  children: (tilt: { rotateX: MotionValue<number>; rotateY: MotionValue<number> }) => React.ReactNode
}) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)

  // Pointer tilt (−1…1), springy like FOIL's Spring(200, 16)
  const px = useSpring(0, { stiffness: 200, damping: 16 })
  const py = useSpring(0, { stiffness: 200, damping: 16 })
  // Idle float
  const ix = useMotionValue(0)
  const iy = useMotionValue(0)
  useAnimationFrame(() => {
    if (reduce) return
    const s = performance.now() / 1000 // page clock: the float continues seamlessly if the card remounts
    ix.set(Math.sin(s * 0.8) * 3.4)
    iy.set(Math.cos(s * 0.7) * 4.6)
  })

  const rotateX = useTransform(() => ix.get() - py.get() * 17)
  const rotateY = useTransform(() => iy.get() + px.get() * 20)

  const onMove = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    px.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)))
    py.set(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)))
  }
  const onLeave = () => { px.set(0); py.set(0) }
  useEffect(() => onLeave, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} style={{ width, height, perspective: 900 }} onPointerMove={onMove} onPointerLeave={onLeave} onPointerUp={onLeave} className="touch-none">
      <motion.div
        role={onClick ? 'button' : undefined}
        onClick={onClick}
        style={{ rotateX, rotateY, borderRadius: radius }}
        className={onClick ? 'relative size-full cursor-pointer' : 'relative size-full'}
      >
        {children({ rotateX, rotateY })}
      </motion.div>
    </div>
  )
}

/** Empty placeholder: the floating card with the glass face */
export function GlassPlaceholder({ width, height, radius, label, blinking = false }: {
  width: number
  height: number
  radius: number
  label?: string
  /** Generating: the card blinks (temporary, Daria will send the animation) */
  blinking?: boolean
}) {
  return (
    <TiltCard width={width} height={height} radius={radius}>
      {(tilt) => <GlassFace {...tilt} radius={radius} label={label} blinking={blinking} />}
    </TiltCard>
  )
}

/** Glass face of the card: frosted glass, holographic film, light reflection, debossed caption */
export function GlassFace({ rotateX, rotateY, radius, label = 'Your widget will appear here', blinking = false }: {
  rotateX: MotionValue<number>
  rotateY: MotionValue<number>
  radius: number
  label?: string
  blinking?: boolean
}) {
  // Light follows the lean: 0…100% across the card
  const lx = useTransform(() => 50 + rotateY.get() * 2.6)
  const ly = useTransform(() => 35 - rotateX.get() * 2.6)
  const glare = useMotionTemplate`radial-gradient(farthest-corner circle at ${lx}% ${ly}%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.25) 28%, rgba(255,255,255,0) 60%)`
  return (
    // Edge glow = the chat input's Border beam, so the card and the field share one effect
    <BorderBeam size="md" theme="light" colorVariant="colorful" borderRadius={radius} className="absolute inset-0" style={{ position: 'absolute' }}>
    <motion.div
      aria-label={label}
      animate={blinking ? { opacity: [1, 0.45, 1] } : { opacity: 1 }}
      transition={blinking ? { duration: 1.1, ease: 'easeInOut', repeat: Infinity } : { duration: 0.3 }}
      style={{ borderRadius: radius }}
      className="absolute inset-0 overflow-hidden bg-white/40 backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_0_0_1px_rgba(255,255,255,0.7),inset_0_-1px_0_rgba(0,0,0,0.04),0_18px_40px_-12px_rgba(0,0,0,0.18),0_2px_8px_rgba(0,0,0,0.05)]"
    >
      {/* Organic shimmer: soft wavy colour bands drifting across the glass (instead of the holographic film) */}
      <OrganicShimmer />
      {/* Light reflection */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ backgroundImage: glare }} />
      {/* Occasional sweeping glint */}
      <div aria-hidden className="glass-glint pointer-events-none absolute inset-0" />

      {/* Debossed caption */}
      <div className="absolute inset-0 grid place-items-center px-6">
        <span
          className="text-center text-[19px] font-semibold tracking-[-0.01em] text-black/[0.13]"
          style={{ textShadow: '0 1px 0 rgba(255,255,255,0.9), 0 -1px 0 rgba(0,0,0,0.08)' }}
        >
          {label}
        </span>
      </div>
    </motion.div>
    </BorderBeam>
  )
}

/**
 * Organic shimmer (look after transitions.dev "Organic shimmer": wavy shimmer + edge glow; own implementation):
 * a soft pastel spectrum band, heavily blurred with rounded ends, drifts diagonally across the card while it
 * slowly swells and bends (keyframes in index.css), so it reads as a breathing wave rather than a straight bar.
 */
function OrganicShimmer() {
  return <div aria-hidden className="organic-shimmer pointer-events-none absolute -inset-y-10 left-0 w-[70%] rounded-[45%] opacity-[0.45] blur-[14px]" />
}
