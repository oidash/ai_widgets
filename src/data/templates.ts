import type { WidgetSpec } from './types'
import { shuffledWidgets, type WiggleSize } from '@/components/wigggle/registry'

/** Home content. Real widgets from wigggle-ui (MIT), shuffled per load. */
const KIND: Record<string, WidgetSpec['kind']> = { calendar: 'calendar', clock: 'blank', dashboard: 'steps', media: 'photo', productivity: 'blank', sale: 'blank', stock: 'blank' }
const TITLE: Record<string, string> = { calendar: 'Calendar', clock: 'Clock', dashboard: 'Activity', media: 'Media', productivity: 'Productivity', sale: 'Shopping', stock: 'Stocks' }

const IOS_SIZE = { sm: 'S', md: 'M', lg: 'L' } as const

const fromWiggle = (wid: string, size: WiggleSize): WidgetSpec => {
  const cat = wid.replace(/^(md|lg)-/, '').replace(/-\d+$/, '')
  return { id: `wg-${wid}`, wiggleId: wid, kind: KIND[cat] ?? 'blank', title: TITLE[cat] ?? 'Widget', size: IOS_SIZE[size], background: '#ffffff', options: {} }
}

/** wigggle-ui widgets in random order (new order on every page load): 5 small ones → carousel, all the rest
 *  (small, wide, large) → masonry gallery */
const shuffled = shuffledWidgets.map((w) => fromWiggle(w.id, w.size))
const firstSmall = shuffled.filter((w) => w.size === 'S').slice(0, 5)
export const featured: WidgetSpec[] = firstSmall
export const examples: WidgetSpec[] = shuffled.filter((w) => !firstSmall.includes(w))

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
