import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { ChatMessage, Permission, WidgetSpec } from '@/data/types'
import { featured, newWidget, FEATURED_START } from '@/data/templates'
import { QSTEP, starterSuggestions } from '@/data/aiScript'

/**
 * All app state + navigation in one reducer (no router library).
 * Screens: home → chat. The chat screen has an expandable top panel (widget) and
 * a permission drawer; both are state here so any component can drive them.
 */
export type Screen = 'home' | 'chat'

export interface AppState {
  screen: Screen
  /** Carousel selection on Home (one is preselected) */
  selectedId: string
  /** How the chat was opened: Generate button = build a new widget, gallery tap = change the picked one */
  chatMode: ChatMode
  /** Widget being edited */
  draft: WidgetSpec
  messages: ChatMessage[]
  suggestions: string[]
  /** AI is "generating": widget shows the reveal state */
  busy: boolean
  /** Top panel expanded (big widget + "Use widget") */
  /** The top widget has real content: a picked ready-made one, or Generate after the first applied prompt.
   *  Until then the top shows an empty placeholder and there is no Use widget / Expand. */
  ready: boolean
  expanded: boolean
  /** "Use widget" pressed: how-to block is shown */
  used: boolean
  /** Permission drawer is open for this permission; `prompt` is resumed after the answer */
  permissionAsk?: { permission: Permission; prompt: string }
  granted: Permission[]
  denied: Permission[]
  /** The bot asked a question: the next message answers it (quote text) */
  awaiting?: 'quote'
}

export type Action =
  | { type: 'select'; id: string }
  | { type: 'openChat'; mode: ChatMode; widget?: WidgetSpec }
  | { type: 'goHome' }
  | { type: 'updateDraft'; patch: Partial<WidgetSpec> }
  | { type: 'addMessage'; message: ChatMessage }
  | { type: 'setSuggestions'; suggestions: string[] }
  | { type: 'setBusy'; busy: boolean }
  | { type: 'setExpanded'; expanded: boolean }
  | { type: 'use' }
  | { type: 'askPermission'; permission: Permission; prompt: string }
  | { type: 'answerPermission'; allow: boolean }
  | { type: 'setAwaiting'; awaiting?: 'quote' }

const initial: AppState = {
  screen: 'home',
  selectedId: featured[FEATURED_START].id,
  chatMode: 'create',
  draft: newWidget(),
  messages: [],
  suggestions: starterSuggestions,
  busy: false,
  ready: false,
  expanded: false,
  used: false,
  granted: [],
  denied: [],
}

export type ChatMode = 'create' | 'edit'

/** The bot opens the chat and the input invites the next step, worded for each way in */
export const CHAT_COPY: Record<ChatMode, { greeting: string; placeholder: string }> = {
  create: {
    greeting: 'Hi! I’ll help you build your widget from scratch. What should it show? Describe it or pick an idea below.',
    placeholder: 'Describe your widget',
  },
  edit: {
    greeting: 'Nice pick! What would you like to change? Colors, content, size, anything.',
    placeholder: 'Describe a change',
  },
}
const EDIT_SUGGESTIONS = ['Make it a weather widget']

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'select':
      return { ...s, selectedId: a.id }
    case 'openChat': {
      // The flowers quote from the gallery becomes the editable quote demo widget (scenario 2)
      const quote = a.mode === 'edit' && a.widget?.customId === 'quote'
      return {
        ...s, screen: 'chat', chatMode: a.mode,
        messages: [{ id: 'greeting', from: 'ai', text: CHAT_COPY[a.mode].greeting }],
        suggestions: quote ? [QSTEP.photo, QSTEP.own] : a.mode === 'edit' ? EDIT_SUGGESTIONS : starterSuggestions,
        busy: false, expanded: false, used: false, awaiting: undefined,
        // Generate starts from an empty placeholder; a picked widget comes in ready
        ready: a.mode === 'edit' && !!a.widget,
        draft: quote
          ? { ...a.widget!, id: `w-${Date.now()}`, kind: 'quote', size: 'M', customId: undefined, wiggleId: undefined, options: {} }
          : a.mode === 'edit' && a.widget ? { ...a.widget, id: `w-${Date.now()}` } : newWidget(),
      }
    }
    case 'goHome':
      return { ...s, screen: 'home', permissionAsk: undefined }
    case 'updateDraft':
      // A new kind (e.g. clock → weather) drops the ready-made wigggle tile so the change is visible
      return { ...s, ready: true, draft: { ...s.draft, ...a.patch, ...(a.patch.kind && a.patch.kind !== s.draft.kind ? { wiggleId: undefined, customId: undefined } : {}) } }
    case 'addMessage':
      return { ...s, messages: [...s.messages, a.message] }
    case 'setSuggestions':
      return { ...s, suggestions: a.suggestions }
    case 'setAwaiting':
      return { ...s, awaiting: a.awaiting }
    case 'setBusy':
      return { ...s, busy: a.busy }
    case 'setExpanded':
      return { ...s, expanded: a.expanded, used: a.expanded ? s.used : false }
    case 'use':
      return { ...s, used: true, expanded: true }
    case 'askPermission':
      return { ...s, permissionAsk: { permission: a.permission, prompt: a.prompt } }
    case 'answerPermission': {
      if (!s.permissionAsk) return s
      const p = s.permissionAsk.permission
      return a.allow
        ? { ...s, granted: [...s.granted, p], permissionAsk: undefined }
        : { ...s, denied: [...s.denied, p], permissionAsk: undefined }
    }
  }
}

type Ctx = { state: AppState; dispatch: (a: Action) => void }
const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial)
  return <AppCtx.Provider value={{ state, dispatch }}>{children}</AppCtx.Provider>
}

export function useApp() {
  const v = useContext(AppCtx)
  if (!v) throw new Error('useApp must be used inside AppProvider')
  return v
}
