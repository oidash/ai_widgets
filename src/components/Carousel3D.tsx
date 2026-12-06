import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * 3D curved carousel, after jh3y's "CSS Scroll-Driven Image Carousel": cards sit on an arc of a
 * big cylinder, the whole strip spans the device width and fades out at the edges.
 * Items loop endlessly (5 cards → positions -2..2 around the front one).
 * Drag/swipe horizontally to spin; on release it snaps to the nearest card.
 * Tapping a side card brings it to front. `onChange` gets the front index.
 */
export function Carousel3D<T>({ items, renderItem, index, onChange, cardWidth = 170, cardHeight = 170, step = 30, gap = 17, perspective = 420, className }: {
  items: T[]
  renderItem: (item: T, i: number, active: boolean) => ReactNode
  index: number
  onChange: (i: number) => void
  cardWidth?: number
  cardHeight?: number
  /** degrees between neighbouring cards on the cylinder */
  step?: number
  gap?: number
  perspective?: number
  className?: string
}) {
  const n = items.length
  // Cylinder radius so neighbours keep `gap` between them: (item + gap) / sin(step)
  const radius = Math.round((cardWidth + gap) / Math.sin((step * Math.PI) / 180))

  // Continuous position in "cards" (can go past n) so snapping always takes the short way
  const [pos, setPos] = useState(index)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; p: number; moved: boolean } | null>(null)
  // Last offset of each card: a card that wraps from one edge to the other must jump, not animate across
  const lastD = useRef<number[]>([])

  const wrap = (i: number) => ((i % n) + n) % n
  const snapTo = (p: number) => {
    const k = Math.round(p)
    setPos(k)
    onChange(wrap(k))
  }

  const onDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, p: pos, moved: false }
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const onMove = (e: PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 4) drag.current.moved = true
    setPos(drag.current.p - dx / (cardWidth * 1.1)) // px → cards
  }
  const onUp = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    if (!d) return
    if (d.moved) return snapTo(pos)
    // Tap: bring the hit card to front
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('[data-ring-offset]')
    if (el) snapTo(Math.round(pos) + Math.round(Number(el.getAttribute('data-ring-offset'))))
  }

  const front = wrap(Math.round(pos))
  const half = n / 2

  // Index changed from outside (e.g. pagination dots): spin the shortest way to it
  useEffect(() => {
    if (drag.current || index === front) return
    let delta = wrap(index - front)
    if (delta > half) delta -= n
    setPos(Math.round(pos) + delta)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])
  return (
    <div
      className={cn('relative w-full touch-pan-y overflow-hidden select-none', dragging ? 'cursor-grabbing' : 'cursor-grab', className)}
      style={{
        height: cardHeight + 60, // 30px above and below the cards
        perspective,
        maskImage: `linear-gradient(90deg, transparent 0, #000 18%, #000 82%, transparent 100%)`,
      }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{ width: cardWidth, height: cardHeight, margin: `${-cardHeight / 2}px 0 0 ${-cardWidth / 2}px`, transformStyle: 'preserve-3d', transform: `translateZ(${-radius}px)` }}
      >
        {items.map((item, i) => {
          // Signed distance of this card from the front, wrapped to (-n/2, n/2]
          let d = wrap(i - pos + half) - half
          if (d <= -half) d += n
          const hidden = Math.abs(d) > half - 0.5 // the card that is "behind", while it wraps around
          const jumped = lastD.current[i] !== undefined && Math.abs(d - lastD.current[i]) > half
          lastD.current[i] = d
          return (
            <div
              key={i}
              data-ring-offset={d}
              className={cn('absolute inset-0', !dragging && !jumped && 'transition-[transform,opacity] duration-700 ease-ios')}
              style={{
                transform: `rotateY(${d * step}deg) translateZ(${radius}px)`,
                opacity: hidden ? 0 : 1,
                zIndex: 10 - Math.round(Math.abs(d)),
              }}
            >
              {renderItem(item, i, i === front)}
            </div>
          )
        })}
      </div>
    </div>
  )
}
