import type { WidgetSpec } from './types'

/**
 * Mock content for Home. Placeholders for now; later threads fill real visuals.
 * `featured` = 3D carousel, exactly 5 cards (front one is selected), `examples` = grid below.
 */
export const featured: WidgetSpec[] = [
  { id: 'f-weather', kind: 'weather', title: 'Погода', size: 'S',
    background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { temp: 3 } },
  { id: 'f-calendar', kind: 'calendar', title: 'Календарь', size: 'S',
    background: 'linear-gradient(180deg,#ff6b6b,#ff9f80)', options: {} },
  { id: 'f-steps', kind: 'steps', title: 'Шаги', size: 'S',
    background: 'linear-gradient(180deg,#34c759,#30b0c7)', options: { steps: 6840 } },
  { id: 'f-photo', kind: 'photo', title: 'Фото дня', size: 'S',
    background: 'linear-gradient(180deg,#af52de,#ff7eb3)', options: {} },
  { id: 'f-quote', kind: 'quote', title: 'Цитата', size: 'S',
    background: 'linear-gradient(180deg,#1c1c1e,#48484a)', options: {} },
]

export const examples: WidgetSpec[] = [
  { id: 'e-quote', kind: 'quote', title: 'Цитата дня', size: 'S', background: 'linear-gradient(135deg,#1c1c1e,#3a3a3c)', options: {} },
  { id: 'e-battery', kind: 'battery', title: 'Батарея', size: 'S', background: 'linear-gradient(135deg,#30d158,#0a84ff)', options: {} },
  { id: 'e-blank-1', kind: 'blank', title: 'Пример', size: 'S', background: 'linear-gradient(135deg,#ffd60a,#ff9f0a)', options: {} },
  { id: 'e-blank-2', kind: 'blank', title: 'Пример', size: 'S', background: 'linear-gradient(135deg,#64d2ff,#5e5ce6)', options: {} },
  { id: 'e-blank-3', kind: 'blank', title: 'Пример', size: 'S', background: 'linear-gradient(135deg,#ff375f,#bf5af2)', options: {} },
  { id: 'e-blank-4', kind: 'blank', title: 'Пример', size: 'S', background: 'linear-gradient(135deg,#8e8e93,#48484a)', options: {} },
]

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
