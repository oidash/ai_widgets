import type { Permission, WidgetSpec } from './types'

/**
 * Scripted "AI". The user's text is matched against `rules` in order.
 * A rule may need a system permission: the chat then opens the permission drawer,
 * and applies `reply` on Allow or `denied` on Don't allow.
 *
 * Demo: "Make a weather widget" → "Add a photo of my dog as the background" → "Add a weekly forecast".
 * Patterns also accept Russian so older prompts keep working.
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
      text: 'Done. Showing the weather where you are right now.',
      patch: { kind: 'weather', title: 'Weather', background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { temp: 3, city: 'Here' } },
      suggestions: ['Add a photo of my dog as the background', 'Add a weekly forecast'],
    }),
    denied: () => ({
      text: 'Okay, no location. Showing the weather in London, you can change the city.',
      patch: { kind: 'weather', title: 'Weather', background: 'linear-gradient(180deg,#4a90e2,#7fb5f0)', options: { temp: 3, city: 'London' } },
      suggestions: ['Show Paris instead', 'Add a weekly forecast'],
    }),
  },
  {
    id: 'photo',
    test: /фото|собак|фон|photo|dog|background/i,
    permission: 'photos',
    reply: (s) => ({
      text: 'Set your photo as the background and dimmed it so the text stays readable.',
      patch: { options: { ...s.options, photo: true }, background: 'linear-gradient(180deg,#8d6e63,#3e2723)' },
      suggestions: ['Add a weekly forecast', 'Make the text bigger'],
    }),
    denied: () => ({
      text: 'I can’t do that without photo access. I can pick a nice gradient instead.',
      suggestions: ['Pick a gradient', 'Add a weekly forecast'],
    }),
  },
  {
    id: 'forecast',
    test: /недел|прогноз|forecast|week/i,
    reply: (s) => ({
      text: 'Added a 7-day forecast and made the widget medium-sized.',
      patch: { size: 'M', options: { ...s.options, forecastDays: 7 } },
      suggestions: ['Make the text bigger', 'Back to small'],
    }),
  },
  {
    id: 'calendar',
    test: /календар|встреч|calendar|meeting|event/i,
    permission: 'calendar',
    reply: () => ({
      text: 'Showing your next events from Calendar.',
      patch: { kind: 'calendar', title: 'Calendar', background: 'linear-gradient(180deg,#ff6b6b,#ff9f80)' },
      suggestions: ['Today only', 'Make it dark'],
    }),
  },
  {
    id: 'steps',
    test: /шаг|steps|здоров/i,
    permission: 'health',
    reply: () => ({
      text: 'Showing today’s steps from Health.',
      patch: { kind: 'steps', title: 'Steps', background: 'linear-gradient(180deg,#34c759,#30b0c7)', options: { steps: 6840 } },
      suggestions: ['Add a 10,000 goal', 'Make it dark'],
    }),
  },
  {
    id: 'size-small',
    test: /маленьк|small/i,
    reply: () => ({ text: 'Back to small.', patch: { size: 'S' } }),
  },
  {
    id: 'dark',
    test: /тёмн|темн|dark|градиент|gradient/i,
    reply: () => ({ text: 'Done.', patch: { background: 'linear-gradient(135deg,#1c1c1e,#3a3a3c)' } }),
  },
]

export const fallback: AiReply = {
  text: 'Here’s what I can do for now. Pick a suggestion below.',
  suggestions: ['Make a weather widget', 'Add a photo of my dog as the background', 'Show today’s steps'],
}

/** Suggestions before the first message */
export const starterSuggestions = ['Make a weather widget', 'Show today’s steps', 'My next meetings']

export const findRule = (input: string) => rules.find((r) => r.test.test(input))

export const permissionCopy: Record<Permission, { title: string; text: string }> = {
  location: { title: 'Allow location access?', text: 'So the widget shows the weather where you are.' },
  photos: { title: 'Allow photo access?', text: 'You pick one photo, the rest stay private.' },
  calendar: { title: 'Allow calendar access?', text: 'The widget will show your next events.' },
  health: { title: 'Allow Health access?', text: 'The widget will show today’s steps.' },
}
