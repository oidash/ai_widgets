import { useEffect, type ReactNode } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useTransform, type MotionValue, type PanInfo } from 'motion/react'
import { cn } from '@/lib/utils'

/**
 * "Wiggling cards" carousel, after Watermelon UI's wiggling-cards (ui.watermelon.sh/animated-components/wiggling-cards):
 * a flat row of cards; while it moves, each card tilts ±10°, blurs and fades by its distance from the centre,
 * so only the front card is fully visible. Drag/swipe or flick to go to the next card (no looping).
 * Same outer size as Carousel3D (card + 30px above and below), so the home layout stays put.
 */
const DRAG_BUFFER = 60
const VELOCITY_THRESHOLD = 500
const SPRING = { type: 'spring', stiffness: 300, damping: 40 } as const

export function WigglingCarousel<T>({ items, renderItem, index, onChange, cardWidth = 170, cardHeight = 170, gap = 40, widthOf, className }: {
  items: T[]
  renderItem: (item: T, i: number, active: boolean) => ReactNode
  index: number
  onChange: (i: number) => void
  cardWidth?: number
  cardHeight?: number
  gap?: number
  /** Per-card width (mixed square and horizontal widgets); defaults to cardWidth */
  widthOf?: (item: T, i: number) => number
  className?: string
}) {
  const widths = items.map((it, i) => widthOf?.(it, i) ?? cardWidth)
  // Centre of each card along the row; the row is shifted so the active card's centre sits mid-screen
  const centres = widths.map((w, i) => widths.slice(0, i).reduce((a, b) => a + b + gap, 0) + w / 2)
  const target = (i: number) => -centres[i]
  const x = useMotionValue(target(index))
  const key = widths.join(',')

  // Index changed from outside (dots) or after a drag: spring to that card
  useEffect(() => {
    const c = animate(x, target(index), SPRING)
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, key, x])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info
    let next = index
    if (offset.x < -DRAG_BUFFER || velocity.x < -VELOCITY_THRESHOLD) next = Math.min(index + 1, items.length - 1)
    else if (offset.x > DRAG_BUFFER || velocity.x > VELOCITY_THRESHOLD) next = Math.max(index - 1, 0)
    if (next !== index) onChange(next)
    else animate(x, target(index), SPRING)
  }

  return (
    <div className={cn('relative flex w-full items-center justify-center', className)} style={{ height: cardHeight + 60 }}>
      <div className="absolute top-1/2 left-1/2 -translate-y-1/2">
        <motion.div
          className="flex w-max touch-pan-y cursor-grab active:cursor-grabbing"
          drag="x"
          dragConstraints={{ left: target(items.length - 1), right: target(0) }}
          dragElastic={0.2}
          style={{ x, gap, perspective: 1000 }}
          onDragEnd={onDragEnd}
        >
          {items.map((item, i) => (
            <WiggleCard key={i} centre={centres[i]} x={x} cardWidth={widths[i]} falloff={cardWidth} cardHeight={cardHeight} onTap={() => i !== index && onChange(i)}>
              {renderItem(item, i, i === index)}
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
