import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { ChatMessage, Permission, WidgetSpec } from '@/data/types'
import { featured, newWidget } from '@/data/templates'
import { starterSuggestions } from '@/data/aiScript'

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
  /** Widget being edited */
  draft: WidgetSpec
  messages: ChatMessage[]
  suggestions: string[]
  /** AI is "generating": widget shows the reveal state */
  busy: boolean
  /** Top panel expanded (big widget + "Use widget") */
  expanded: boolean
  /** "Use widget" pressed: how-to block is shown */
  used: boolean
  /** Permission drawer is open for this permission; `prompt` is resumed after the answer */
  permissionAsk?: { permission: Permission; prompt: string }
  granted: Permission[]
  denied: Permission[]
}

export type Action =
  | { type: 'select'; id: string }
  | { type: 'openChat'; widget?: WidgetSpec }
  | { type: 'goHome' }
  | { type: 'updateDraft'; patch: Partial<WidgetSpec> }
  | { type: 'addMessage'; message: ChatMessage }
  | { type: 'setSuggestions'; suggestions: string[] }
  | { type: 'setBusy'; busy: boolean }
  | { type: 'setExpanded'; expanded: boolean }
  | { type: 'use' }
  | { type: 'askPermission'; permission: Permission; prompt: string }
  | { type: 'answerPermission'; allow: boolean }

const initial: AppState = {
  screen: 'home',
  selectedId: featured[0].id,
  draft: newWidget(),
  messages: [],
  suggestions: starterSuggestions,
  busy: false,
  expanded: false,
  used: false,
  granted: [],
  denied: [],
}

/** The bot opens every chat with an offer to build the widget */
const GREETING: ChatMessage = { id: 'greeting', from: 'ai', text: 'Hi! Let’s make your widget. Tell me what it should show, or pick an idea below.' }

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'select':
      return { ...s, selectedId: a.id }
    case 'openChat':
      return {
        ...s, screen: 'chat', messages: [GREETING], suggestions: starterSuggestions, busy: false, expanded: false, used: false,
        draft: a.widget ? { ...a.widget, id: `w-${Date.now()}` } : newWidget(),
      }
    case 'goHome':
      return { ...s, screen: 'home', permissionAsk: undefined }
    case 'updateDraft':
      return { ...s, draft: { ...s.draft, ...a.patch } }
    case 'addMessage':
      return { ...s, messages: [...s.messages, a.message] }
    case 'setSuggestions':
      return { ...s, suggestions: a.suggestions }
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
