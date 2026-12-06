import type { WidgetSpec } from './types'
import { CUSTOM_WIDGETS, type CustomWidgetDef } from '@/components/custom/widgets'

/**
 * Home content: Daria's custom widgets (components/custom/widgets.tsx).
 * Carousel = 5 fixed widgets (CAROUSEL_IDS), the rest go to the gallery in random order.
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

/** Carousel is fixed (Daria 2026-12-07): leaves clock first, then quote → music → meeting → calendar; loops endlessly */
const CAROUSEL_IDS = ['leaves', 'quote', 'music', 'meeting', 'calendar']
const carousel = CAROUSEL_IDS.map((id) => CUSTOM_WIDGETS.find((w) => w.id === id)!)
export const featured: WidgetSpec[] = carousel.map(fromCustom)
export const examples: WidgetSpec[] = shuffle(CUSTOM_WIDGETS.filter((w) => !carousel.includes(w))).map(fromCustom)
/** Carousel starts on the first card (the leaves clock) */
export const FEATURED_START = 0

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
