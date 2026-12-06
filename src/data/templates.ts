import type { WidgetSpec } from './types'
import { CUSTOM_WIDGETS, type CustomWidgetDef } from '@/components/custom/widgets'

/**
 * Home content: Daria's custom widgets (components/custom/widgets.tsx), new random pick on every page load.
 * Carousel = 5 of them, always 2 horizontal + 3 square, alternating (square, wide, square, wide, square) so
 * squares and horizontals always sit together; the rest go to the gallery. The old wigggle-ui widgets are
 * still in components/wigggle if ever needed.
 */
const shuffle = <T,>(a: T[]) => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

const fromCustom = (w: CustomWidgetDef): WidgetSpec => ({
  id: `cw-${w.id}`, customId: w.id, kind: 'blank', title: w.title, size: w.size, background: '#ffffff', options: {},
})

const squares = shuffle(CUSTOM_WIDGETS.filter((w) => w.size === 'S'))
const wides = shuffle(CUSTOM_WIDGETS.filter((w) => w.size === 'M'))
const carousel = [squares[0], wides[0], squares[1], wides[1], squares[2]]
export const featured: WidgetSpec[] = carousel.map(fromCustom)
export const examples: WidgetSpec[] = shuffle(CUSTOM_WIDGETS.filter((w) => !carousel.includes(w))).map(fromCustom)
/** Carousel starts on the middle card, so a horizontal widget sits on each side of it */
export const FEATURED_START = 2

export const allTemplates = [...featured, ...examples]

export const newWidget = (overrides: Partial<WidgetSpec> = {}): WidgetSpec => ({
  id: `w-${Date.now()}`,
  kind: 'blank',
  title: 'New widget',
  size: 'S',
  background: 'linear-gradient(180deg,#e5e5ea,#d1d1d6)',
  options: {},
  ...overrides,
})
