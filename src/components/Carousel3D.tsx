import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * 3D ring carousel (cards on a cylinder, rotated around Y), inspired by jh3y's scroll carousel.
 * Drag/swipe horizontally to spin; on release it snaps so one card faces front.
 * Tapping a side card brings it to front. `onChange` gets the front index.
 */
export function Carousel3D<T>({ items, renderItem, index, onChange, cardWidth = 150, cardHeight = 150, gap = 90, className }: {
  items: T[]
  renderItem: (item: T, i: number, active: boolean) => ReactNode
  index: number
  onChange: (i: number) => void
  cardWidth?: number
  cardHeight?: number
  gap?: number
  className?: string
}) {
  const n = items.length
  const step = 360 / n
  // Ring radius so neighbouring cards keep `gap` between them
  const radius = Math.round((cardWidth / 2 + gap / 2) / Math.tan(Math.PI / n))

  // Continuous angle (can go past 360) so snapping always takes the short way
  const [angle, setAngle] = useState(-index * step)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; a: number; moved: boolean } | null>(null)

  const snapTo = (a: number) => {
    const k = Math.round(-a / step)
    setAngle(-k * step)
    onChange(((k % n) + n) % n)
  }

  const onDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, a: angle, moved: false }
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const onMove = (e: PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 4) drag.current.moved = true
    setAngle(drag.current.a + dx * 0.4) // px → degrees
  }
  const onUp = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    if (!d) return
    if (d.moved) return snapTo(angle)
    // Tap: find which card was hit and bring it to front
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('[data-ring-index]')
    if (el) {
      const i = Number(el.getAttribute('data-ring-index'))
      const front = Math.round(-angle / step)
      // shortest signed distance from current front to i
      const delta = ((((i - front) % n) + n + Math.floor(n / 2)) % n) - Math.floor(n / 2)
      snapTo(-(front + delta) * step)
    }
  }

  const front = ((Math.round(-angle / step) % n) + n) % n

  return (
    <div
      className={cn('relative grid touch-pan-y place-items-center select-none', dragging ? 'cursor-grabbing' : 'cursor-grab', className)}
      style={{ height: cardHeight + 40, perspective: 900 }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
    >
      <div
        className={cn('relative', !dragging && 'transition-transform duration-700 ease-ios')}
        style={{
          width: cardWidth, height: cardHeight,
          transformStyle: 'preserve-3d',
          transform: `translateZ(${-radius}px) rotateY(${angle}deg)`,
        }}
      >
        {items.map((item, i) => {
          // How far this card is from facing the viewer (0 = front, 180 = back)
          const rel = Math.abs(((((i * step + angle) % 360) + 540) % 360) - 180)
          return (
            <div
              key={i}
              data-ring-index={i}
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                opacity: 1 - Math.min(rel, 150) / 220,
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
