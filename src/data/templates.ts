import type { WidgetSpec } from './types'

/** Gallery on Home. Mock data; real content comes in the "Home" thread. */
export const templates: WidgetSpec[] = [
  { id: 't-weather', kind: 'weather', title: 'Погода', size: 'S',
    background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { city: 'Москва', temp: 3 } },
  { id: 't-calendar', kind: 'calendar', title: 'Календарь', size: 'M',
    background: '#ffffff', options: {} },
  { id: 't-steps', kind: 'steps', title: 'Шаги', size: 'S',
    background: 'linear-gradient(180deg,#34c759,#30b0c7)', options: { steps: 6840 } },
  { id: 't-quote', kind: 'quote', title: 'Цитата дня', size: 'M',
    background: 'linear-gradient(135deg,#1c1c1e,#3a3a3c)', options: {} },
]

export const newWidget = (overrides: Partial<WidgetSpec> = {}): WidgetSpec => ({
  id: `w-${Date.now()}`,
  kind: 'blank',
  title: 'Новый виджет',
  size: 'S',
  background: 'linear-gradient(180deg,#e5e5ea,#d1d1d6)',
  options: {},
  ...overrides,
})
