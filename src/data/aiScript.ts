import type { Permission, WidgetSpec } from './types'

/**
 * Scripted "AI". The user's text is matched against `rules` in order.
 * A rule may need a system permission: the chat then opens the permission drawer,
 * and applies `reply` on Allow or `denied` on Don't allow.
 *
 * Demo: "Сделай виджет погоды" → "Добавь фото моей собаки на фон" → "Добавь прогноз на неделю".
 */
export interface AiReply {
  text: string
  patch?: Partial<WidgetSpec>
  /** Suggestions shown above the input after this reply */
  suggestions?: string[]
}

export interface Rule {
  id: string
  test: RegExp
  permission?: Permission
  reply: (spec: WidgetSpec) => AiReply
  /** Used when the permission was declined */
  denied?: (spec: WidgetSpec) => AiReply
}

export const rules: Rule[] = [
  {
    id: 'weather',
    test: /погод|weather/i,
    permission: 'location',
    reply: () => ({
      text: 'Готово. Показываю погоду там, где вы сейчас.',
      patch: { kind: 'weather', title: 'Погода', background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { temp: 3, city: 'Здесь' } },
      suggestions: ['Добавь фото моей собаки на фон', 'Добавь прогноз на неделю'],
    }),
    denied: () => ({
      text: 'Хорошо, без геопозиции. Показываю погоду в Москве, город можно сменить.',
      patch: { kind: 'weather', title: 'Погода', background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { temp: 3, city: 'Москва' } },
      suggestions: ['Покажи Санкт-Петербург', 'Добавь прогноз на неделю'],
    }),
  },
  {
    id: 'photo',
    test: /фото|собак|фон|photo/i,
    permission: 'photos',
    reply: (s) => ({
      text: 'Поставила фото на фон и затемнила его, чтобы текст читался.',
      patch: { options: { ...s.options, photo: true }, background: 'linear-gradient(180deg,#8d6e63,#3e2723)' },
      suggestions: ['Добавь прогноз на неделю', 'Сделай текст крупнее'],
    }),
    denied: () => ({
      text: 'Без доступа к фото не получится. Могу подобрать красивый градиент.',
      suggestions: ['Подбери градиент', 'Добавь прогноз на неделю'],
    }),
  },
  {
    id: 'forecast',
    test: /недел|прогноз|forecast/i,
    reply: (s) => ({
      text: 'Добавила прогноз на 7 дней и увеличила виджет до среднего.',
      patch: { size: 'M', options: { ...s.options, forecastDays: 7 } },
      suggestions: ['Сделай текст крупнее', 'Верни маленький размер'],
    }),
  },
  {
    id: 'calendar',
    test: /календар|встреч|calendar/i,
    permission: 'calendar',
    reply: () => ({
      text: 'Показываю ближайшие события из календаря.',
      patch: { kind: 'calendar', title: 'Календарь', background: 'linear-gradient(180deg,#ff6b6b,#ff9f80)' },
      suggestions: ['Только сегодня', 'Сделай тёмным'],
    }),
  },
  {
    id: 'steps',
    test: /шаг|steps|здоров/i,
    permission: 'health',
    reply: () => ({
      text: 'Показываю шаги за сегодня из Здоровья.',
      patch: { kind: 'steps', title: 'Шаги', background: 'linear-gradient(180deg,#34c759,#30b0c7)', options: { steps: 6840 } },
      suggestions: ['Добавь цель 10 000', 'Сделай тёмным'],
    }),
  },
  {
    id: 'size-small',
    test: /маленьк|small/i,
    reply: () => ({ text: 'Вернула маленький размер.', patch: { size: 'S' } }),
  },
  {
    id: 'dark',
    test: /тёмн|темн|dark|градиент/i,
    reply: () => ({ text: 'Готово.', patch: { background: 'linear-gradient(135deg,#1c1c1e,#3a3a3c)' } }),
  },
]

export const fallback: AiReply = {
  text: 'Пока я умею вот это. Выберите подсказку ниже.',
  suggestions: ['Сделай виджет погоды', 'Добавь фото моей собаки на фон', 'Покажи шаги за сегодня'],
}

/** Suggestions before the first message */
export const starterSuggestions = ['Сделай виджет погоды', 'Покажи шаги за сегодня', 'Ближайшие встречи']

export const findRule = (input: string) => rules.find((r) => r.test.test(input))

/** `title` is an accent heading (Switzer, Latin only) → English; `text` stays Russian */
export const permissionCopy: Record<Permission, { title: string; text: string }> = {
  location: { title: 'Allow location access?', text: 'Чтобы показывать погоду там, где вы находитесь.' },
  photos: { title: 'Allow photo access?', text: 'Вы выберете одно фото, остальные останутся закрытыми.' },
  calendar: { title: 'Allow calendar access?', text: 'Виджет покажет ближайшие события.' },
  health: { title: 'Allow Health access?', text: 'Виджет покажет шаги за сегодня.' },
}
