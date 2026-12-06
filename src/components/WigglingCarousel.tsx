import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useTransform, type MotionValue, type PanInfo } from 'motion/react'
import { cn } from '@/lib/utils'

/**
 * "Wiggling cards" carousel, after Watermelon UI's wiggling-cards (ui.watermelon.sh/animated-components/wiggling-cards):
 * a flat row of cards; while it moves, each card tilts ±10°, blurs and fades by its distance from the centre,
 * so only the front card is fully visible. Drag/swipe or flick to go to the next card; loops endlessly both ways.
 * Same outer size as Carousel3D (card + 30px above and below), so the home layout stays put.
 */
const DRAG_BUFFER = 60
const VELOCITY_THRESHOLD = 500
const SPRING = { type: 'spring', stiffness: 300, damping: 40 } as const

/** Infinite loop: the items are repeated COPIES times and the row quietly re-centres on the middle copy */
const COPIES = 5
const MID = Math.floor(COPIES / 2)

export function WigglingCarousel<T>({ items, renderItem, index, onChange, onOpen, cardWidth = 170, cardHeight = 170, gap = 40, widthOf, className }: {
  items: T[]
  renderItem: (item: T, i: number, active: boolean) => ReactNode
  index: number
  onChange: (i: number) => void
  /** Tap on the centred card (side cards scroll to the middle first) */
  onOpen?: (i: number) => void
  cardWidth?: number
  cardHeight?: number
  gap?: number
  /** Per-card width (mixed square and horizontal widgets); defaults to cardWidth */
  widthOf?: (item: T, i: number) => number
  className?: string
}) {
  const n = items.length
  const baseWidths = items.map((it, i) => widthOf?.(it, i) ?? cardWidth)
  const widths = Array.from({ length: n * COPIES }, (_, v) => baseWidths[v % n])
  // Centre of each (virtual) card along the row; the row is shifted so the active card's centre sits mid-screen
  const centres: number[] = []
  widths.reduce((left, w) => (centres.push(left + w / 2), left + w + gap), 0)
  const target = (v: number) => -centres[v]

  // v = virtual position in the repeated row; the logical index is v % n
  const vRef = useRef(MID * n + index)
  const x = useMotionValue(target(vRef.current))
  const anim = useRef<ReturnType<typeof animate> | null>(null)

  const goTo = (v: number) => {
    vRef.current = v
    anim.current?.stop()
    anim.current = animate(x, target(v), {
      ...SPRING,
      onComplete: () => {
        // Drifted off the middle copy: jump to the same card there (looks identical), so scrolling never ends
        if (Math.floor(vRef.current / n) !== MID) {
          vRef.current = MID * n + (vRef.current % n)
          x.set(target(vRef.current))
        }
      },
    })
  }

  // Index changed from outside (dots): go the short way round to that card
  useEffect(() => {
    const cur = vRef.current
    if (cur % n === index) return
    let v = cur - (cur % n) + index
    if (v - cur > n / 2) v -= n
    else if (cur - v > n / 2) v += n
    goTo(v)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, n])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info
    let v = vRef.current
    if (offset.x < -DRAG_BUFFER || velocity.x < -VELOCITY_THRESHOLD) v += 1
    else if (offset.x > DRAG_BUFFER || velocity.x > VELOCITY_THRESHOLD) v -= 1
    v = Math.max(0, Math.min(widths.length - 1, v))
    goTo(v)
    if (v % n !== index) onChange(v % n)
  }

  return (
    <div className={cn('relative flex w-full items-center justify-center overflow-x-clip', className)} style={{ height: cardHeight + 60 }}>
      <div className="absolute top-1/2 left-1/2 -translate-y-1/2">
        <motion.div
          className="flex w-max touch-pan-y cursor-grab active:cursor-grabbing"
          drag="x"
          dragMomentum={false}
          style={{ x, gap, perspective: 1000 }}
          onDragEnd={onDragEnd}
        >
          {widths.map((w, v) => (
            <WiggleCard key={v} centre={centres[v]} x={x} cardWidth={w} falloff={cardWidth} cardHeight={cardHeight} onTap={() => (v !== vRef.current ? (goTo(v), onChange(v % n)) : onOpen?.(v % n))}>
              {renderItem(items[v % n], v % n, v % n === index)}
            </WiggleCard>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

function WiggleCard({ centre, x, cardWidth, falloff, cardHeight, onTap, children }: {
  centre: number
  x: MotionValue<number>
  cardWidth: number
  /** Distance from the middle at which a card has fully faded out */
  falloff: number
  cardHeight: number
  onTap: () => void
  children: ReactNode
}) {
  const distance = useTransform(x, (v) => v + centre)
  const w = falloff
  const rotate = useTransform(distance, [-w, -w * 0.1, 0, w * 0.1, w], [10, 10, 0, -10, -10])
  const blur = useTransform(distance, [-w, -w * 0.2, 0, w * 0.2, w], [4, 2, 0, 2, 4])
  const opacity = useTransform(distance, [-w, -w * 0.2, 0, w * 0.2, w], [0, 0.8, 1, 0.8, 0])
  const filter = useMotionTemplate`blur(${blur}px)`
  return (
    <motion.div style={{ opacity, rotate, filter, minWidth: cardWidth, height: cardHeight }} onTap={onTap} className="relative flex shrink-0 items-center justify-center">
      {children}
    </motion.div>
  )
}
