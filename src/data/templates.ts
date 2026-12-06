import type { WidgetSpec } from './types'
import { shuffledWidgets } from '@/components/wigggle/registry'

/** Home content. Real widgets from wigggle-ui (MIT), shuffled per load. */
const KIND: Record<string, WidgetSpec['kind']> = { calendar: 'calendar', clock: 'blank', dashboard: 'steps', media: 'photo', productivity: 'blank', sale: 'blank', stock: 'blank' }
const TITLE: Record<string, string> = { calendar: 'Календарь', clock: 'Часы', dashboard: 'Активность', media: 'Медиа', productivity: 'Продуктивность', sale: 'Покупки', stock: 'Акции' }

const fromWiggle = (wid: string): WidgetSpec => {
  const cat = wid.replace(/-\d+$/, '')
  return { id: `wg-${wid}`, wiggleId: wid, kind: KIND[cat] ?? 'blank', title: TITLE[cat] ?? 'Виджет', size: 'S', background: '#ffffff', options: {} }
}

/** wigggle-ui widgets in random order (new order on every page load): first 5 → carousel, rest → grid */
const shuffled = shuffledWidgets.map((w) => fromWiggle(w.id))
export const featured: WidgetSpec[] = shuffled.slice(0, 5)
export const examples: WidgetSpec[] = shuffled.slice(5)

export const allTemplates = [...featured, ...examples]

export const newWidget = (overrides: Partial<WidgetSpec> = {}): WidgetSpec => ({
  id: `w-${Date.now()}`,
  kind: 'blank',
  title: 'Новый виджет',
  size: 'S',
  background: 'linear-gradient(180deg,#e5e5ea,#d1d1d6)',
  options: {},
  ...overrides,
})
