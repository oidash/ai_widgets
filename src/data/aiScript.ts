import type { WidgetSpec } from './types'

/**
 * Scripted "AI". Matches the user's text against rules in order.
 * Demo: "Сделай виджет погоды" → "Добавь фото моей собаки на фон" → "Добавь прогноз на неделю".
 * The "AI chat" thread will extend the rules and add pickers/permission cards.
 */
export interface AiReply {
  text: string
  patch?: Partial<WidgetSpec>
  chips?: string[]
}

interface Rule {
  test: RegExp
  reply: (spec: WidgetSpec) => AiReply
}

const rules: Rule[] = [
  {
    test: /погод/i,
    reply: () => ({
      text: 'Готово. Показываю погоду там, где вы сейчас.',
      patch: { kind: 'weather', title: 'Погода', background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { city: 'Москва', temp: 3 } },
      chips: ['Добавь фото на фон', 'Прогноз на неделю'],
    }),
  },
  {
    test: /фото|собак|фон/i,
    reply: (s) => ({
      text: 'Поставила фото на фон и затемнила его, чтобы текст читался.',
      patch: { options: { ...s.options, photo: true } },
    }),
  },
  {
    test: /недел|прогноз/i,
    reply: (s) => ({
      text: 'Добавила прогноз на 7 дней и увеличила виджет до среднего.',
      patch: { size: 'M', options: { ...s.options, forecastDays: 7 } },
    }),
  },
]

export const fallback: AiReply = {
  text: 'Пока я умею вот это:',
  chips: ['Сделай виджет погоды', 'Добавь фото на фон', 'Прогноз на неделю'],
}

export function respond(input: string, spec: WidgetSpec): AiReply {
  const rule = rules.find((r) => r.test.test(input))
  return rule ? rule.reply(spec) : fallback
}
