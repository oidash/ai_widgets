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
  /** The next user message is an answer (e.g. the quote text), not a new request */
  await?: 'quote'
}

export interface Rule {
  id: string
  test: RegExp
  permission?: Permission
  reply: (spec: WidgetSpec) => AiReply
  /** Used when the permission was declined */
  denied?: (spec: WidgetSpec) => AiReply
}

/**
 * The demo scenario (Daria, 2026-12-07). These are the only widgets the prototype builds:
 *   1. "Make a weather widget"   → location drawer → Bangkok weather, medium, 7-day forecast, blue sky + soft cloud
 *   2. "Add a photo of my dog"   → photo-access drawer → the dog becomes the background
 *   3. "Try a modern layout"     → second composition (big temp, pills, weekday strip)
 *   4. "Make the text brighter"  → all text turns bright
 * Anything else gets a friendly nudge towards the next step (see fallbackFor).
 */
export const STEP = {
  weather: 'Make a weather widget',
  photo: 'Add a photo of my dog',
  layout: 'Try a modern layout',
  bright: 'Make the text brighter',
} as const

export const rules: Rule[] = [
  {
    id: 'weather',
    test: /weather|погод/i,
    permission: 'location',
    reply: (s) => ({
      text: 'Here’s the weather in Bangkok with a 7-day forecast.',
      patch: { kind: 'weather', title: 'Weather', size: 'M', background: '#2F80ED', options: { city: 'Bangkok' }, customId: undefined, wiggleId: undefined, id: s.id },
      suggestions: [STEP.photo],
    }),
    denied: (s) => ({
      text: 'No problem. I’ll show Bangkok, and you can change the city any time.',
      patch: { kind: 'weather', title: 'Weather', size: 'M', background: '#2F80ED', options: { city: 'Bangkok' }, customId: undefined, wiggleId: undefined, id: s.id },
      suggestions: [STEP.photo],
    }),
  },
  {
    id: 'photo',
    test: /photo|dog|picture|фото|собак/i,
    permission: 'photos',
    reply: (s) => ({
      text: 'Your dog is the background now. I softened the bottom so the forecast stays easy to read.',
      patch: { options: { ...s.options, photo: true } },
      suggestions: [STEP.layout],
    }),
    denied: () => ({
      text: 'No problem, I’ll keep the sky. You can add a photo any time.',
      suggestions: [STEP.photo, STEP.layout],
    }),
  },
  {
    id: 'layout',
    test: /layout|modern|design|style|компоновк|макет/i,
    reply: (s) => ({
      text: 'Here’s a cleaner layout: a big temperature, feels-like and today’s high and low, and the week underneath.',
      patch: { options: { ...s.options, layout: 'modern' } },
      suggestions: [STEP.bright],
    }),
  },
  {
    id: 'bright',
    test: /bright|text|colou?r|ярч|цвет|текст/i,
    reply: (s) => ({
      text: 'Done. The text is brighter now.',
      patch: { options: { ...s.options, bright: true } },
      suggestions: [],
    }),
  },
]

/**
 * Second scenario (Daria, 2026-12-07): the flowers quote widget picked in the gallery.
 *   1. "Use a random photo"  → Daria's sheep photo as the background
 *   2. "Write my own quote"  → the bot asks for a short quote; the user's next message becomes the text
 */
export const QSTEP = {
  photo: 'Use a random photo',
  own: 'Write my own quote',
} as const
/** Longest quote the widget takes; longer ones get a friendly "shorter, please" */
export const QUOTE_MAX = 60

const quoteNext = (s: WidgetSpec, done: 'photo' | 'own') => {
  const left = done === 'photo' ? (s.options.text ? [] : [QSTEP.own]) : (s.options.photo ? [] : [QSTEP.photo])
  return left
}

export const quoteRules: Rule[] = [
  {
    id: 'q-photo',
    test: /random|photo|picture|image|фото|картин/i,
    reply: (s) => ({
      text: 'Here’s a random photo. The quote stays on top.',
      patch: { options: { ...s.options, photo: 'sheep' } },
      suggestions: quoteNext(s, 'photo'),
    }),
  },
  {
    id: 'q-own',
    test: /own quote|my quote|write|свою цитат|цитат/i,
    // The quote itself comes with the next message (see useChat: awaiting 'quote')
    reply: () => ({ text: `Sure! What should it say? Keep it short, up to ${QUOTE_MAX} characters, so it fits nicely.`, suggestions: [], await: 'quote' }),
  },
]

export const quoteReply = (s: WidgetSpec, quote: string): AiReply => {
  if (quote.length > QUOTE_MAX)
    return { text: `That’s a bit long for a widget. Could you make it shorter, up to ${QUOTE_MAX} characters?`, suggestions: [], await: 'quote' }
  return {
    text: 'Done! Your quote is on the widget now.',
    patch: { options: { ...s.options, text: quote } },
    suggestions: quoteNext(s, 'own'),
  }
}

/** Off-script input: point to the next step of the demo instead of a dead end */
/** Off-script input (Daria): the demo plays along, praises the idea, then steers to the scripted chip.
 *  The reply quotes the chip text exactly, so the person can tap it or type the same thing. */
const PRAISE = ['Oh, love that idea!', 'Ooh, great plan!', 'Nice, that’s a cool idea!', 'Great idea, I like where this is going!']
const nudge = (next: string): AiReply => ({
  text: `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} For this demo, let’s go with «${next}». Tap it below or type it yourself.`,
  suggestions: [next],
})

export const fallbackFor = (s: WidgetSpec): AiReply => {
  const ready: AiReply = { text: 'Love it! Your widget is ready. Tap Use widget to add it.', suggestions: [] }
  if (s.kind === 'quote') {
    const next = [...(s.options.photo ? [] : [QSTEP.photo]), ...(s.options.text ? [] : [QSTEP.own])]
    return next.length ? { ...nudge(next[0]), suggestions: next } : ready
  }
  if (s.kind !== 'weather') return nudge(STEP.weather)
  if (!s.options.photo) return nudge(STEP.photo)
  if (s.options.layout !== 'modern') return nudge(STEP.layout)
  if (!s.options.bright) return nudge(STEP.bright)
  return ready
}

/** Suggestions before the first message */
export const starterSuggestions: string[] = [STEP.weather]

export const findRule = (input: string, spec?: WidgetSpec) => (spec?.kind === 'quote' ? quoteRules : rules).find((r) => r.test.test(input))

export const permissionCopy: Record<Permission, { title: string; text: string }> = {
  location: { title: 'Allow location access?', text: 'So the widget shows the weather where you are.' },
  photos: { title: 'Allow photo access?', text: 'You pick one photo, the rest stay private.' },
  calendar: { title: 'Allow calendar access?', text: 'The widget will show your next events.' },
  health: { title: 'Allow Health access?', text: 'The widget will show today’s steps.' },
}
