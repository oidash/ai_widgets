import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Masonry grid after ErgonUI's Masonry (ergonui.netlify.app/#/components/masonry): items of different heights
 * flow into columns, each new item goes to the shortest column. Extra: an item can span all columns (wide/large
 * widgets); it waits until the columns are level, so a spanning item never leaves a hole.
 * Heights are known up front (widgets have fixed sizes), so the layout is computed, not measured.
 */
export type MasonryItem = { key: string; height: number; span?: 1 | 'all'; node: ReactNode }

export function Masonry({ items, width, columns = 2, gap = 16, className }: {
  items: MasonryItem[]
  /** inner width in px */
  width: number
  columns?: number
  gap?: number
  className?: string
}) {
  const colW = (width - gap * (columns - 1)) / columns
  const cols = Array<number>(columns).fill(0)
  const placed: { item: MasonryItem; x: number; y: number; w: number }[] = []
  const pending: MasonryItem[] = [] // spanning items waiting for level columns

  const level = () => cols.every((h) => Math.abs(h - cols[0]) < 1)
  const placeSpan = (item: MasonryItem) => {
    const y = Math.max(...cols)
    placed.push({ item, x: 0, y, w: width })
    cols.fill(y + item.height + gap)
  }
  const placeOne = (item: MasonryItem) => {
    const c = cols.indexOf(Math.min(...cols))
    placed.push({ item, x: c * (colW + gap), y: cols[c], w: colW })
    cols[c] += item.height + gap
  }

  for (const item of items) {
    if (item.span === 'all') {
      if (level()) placeSpan(item)
      else pending.push(item)
    } else {
      placeOne(item)
      while (pending.length && level()) placeSpan(pending.shift()!)
    }
  }
  pending.forEach(placeSpan)

  const height = Math.max(0, Math.max(...cols) - gap)
  return (
    <div data-slot="masonry" className={cn('relative', className)} style={{ width, height }}>
      {placed.map(({ item, x, y, w }) => (
        <div key={item.key} className="absolute" style={{ left: x, top: y, width: w, height: item.height }}>
          {item.node}
        </div>
      ))}
    </div>
  )
}
