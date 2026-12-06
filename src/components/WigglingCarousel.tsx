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

export function WigglingCarousel<T>({ items, renderItem, index, onChange, cardWidth = 170, cardHeight = 170, gap = 40, className }: {
  items: T[]
  renderItem: (item: T, i: number, active: boolean) => ReactNode
  index: number
  onChange: (i: number) => void
  cardWidth?: number
  cardHeight?: number
  gap?: number
  className?: string
}) {
  const stepPx = cardWidth + gap
  const x = useMotionValue(-index * stepPx)

  // Index changed from outside (dots) or after a drag: spring to that card
  useEffect(() => {
    const c = animate(x, -index * stepPx, SPRING)
    return () => c.stop()
  }, [index, stepPx, x])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info
    let next = index
    if (offset.x < -DRAG_BUFFER || velocity.x < -VELOCITY_THRESHOLD) next = Math.min(index + 1, items.length - 1)
    else if (offset.x > DRAG_BUFFER || velocity.x > VELOCITY_THRESHOLD) next = Math.max(index - 1, 0)
    if (next !== index) onChange(next)
    else animate(x, -index * stepPx, SPRING)
  }

  return (
    <div className={cn('relative flex w-full items-center justify-center', className)} style={{ height: cardHeight + 60 }}>
      <div style={{ width: cardWidth }} className="relative">
        <motion.div
          className="flex touch-pan-y cursor-grab active:cursor-grabbing"
          drag="x"
          dragConstraints={{ left: -(items.length - 1) * stepPx, right: 0 }}
          dragElastic={0.2}
          style={{ x, gap, perspective: 1000 }}
          onDragEnd={onDragEnd}
        >
          {items.map((item, i) => (
            <WiggleCard key={i} i={i} x={x} cardWidth={cardWidth} cardHeight={cardHeight} stepPx={stepPx} onTap={() => i !== index && onChange(i)}>
              {renderItem(item, i, i === index)}
            </WiggleCard>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

function WiggleCard({ i, x, cardWidth, cardHeight, stepPx, onTap, children }: {
  i: number
  x: MotionValue<number>
  cardWidth: number
  cardHeight: number
  stepPx: number
  onTap: () => void
  children: ReactNode
}) {
  const distance = useTransform(x, (v) => v + i * stepPx)
  const w = cardWidth
  const rotate = useTransform(distance, [-w, -w * 0.1, 0, w * 0.1, w], [10, 10, 0, -10, -10])
  const blur = useTransform(distance, [-w, -w * 0.2, 0, w * 0.2, w], [4, 2, 0, 2, 4])
  const opacity = useTransform(distance, [-w, -w * 0.2, 0, w * 0.2, w], [0, 0.8, 1, 0.8, 0])
  const filter = useMotionTemplate`blur(${blur}px)`
  return (
    <motion.div style={{ opacity, rotate, filter, minWidth: cardWidth, height: cardHeight }} onTap={onTap} className="relative shrink-0">
      {children}
    </motion.div>
  )
}
