import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { ChatMessage, WidgetSpec } from '../data/types'
import { newWidget } from '../data/templates'

/**
 * App state + navigation in one small reducer (no router library).
 * Screens: home → editor → preview. Sheets (howTo, connections) overlay a screen.
 */
export type Screen = 'home' | 'editor' | 'preview'
export type Sheet = 'none' | 'howTo' | 'connections'

export interface AppState {
  screen: Screen
  sheet: Sheet
  /** Widget being edited / previewed */
  draft: WidgetSpec
  /** First prompt typed on Home, handed to the editor */
  initialPrompt?: string
  /** Chat history of the current draft (kept while going editor ↔ preview) */
  chat: ChatMessage[]
  /** AI is "generating" — widget shows the reveal state */
  busy: boolean
  /** "Мои" shelf on Home, appears after the first save */
  saved: WidgetSpec[]
}

export type Action =
  | { type: 'openEditor'; widget?: WidgetSpec; prompt?: string }
  | { type: 'updateDraft'; patch: Partial<WidgetSpec> }
  | { type: 'consumePrompt' }
  | { type: 'addMessage'; message: ChatMessage }
  | { type: 'setBusy'; busy: boolean }
  | { type: 'openPreview' }
  | { type: 'backToEditor' }
  | { type: 'addToHome' }   // saves draft, opens how-to sheet
  | { type: 'goHome' }
  | { type: 'openSheet'; sheet: Sheet }
  | { type: 'closeSheet' }

const initial: AppState = { screen: 'home', sheet: 'none', draft: newWidget(), chat: [], busy: false, saved: [] }

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'openEditor':
      return {
        ...s, screen: 'editor', sheet: 'none', initialPrompt: a.prompt, chat: [], busy: false,
        draft: a.widget ? { ...a.widget, id: `w-${Date.now()}` } : newWidget(),
      }
    case 'updateDraft':
      return { ...s, draft: { ...s.draft, ...a.patch } }
    case 'consumePrompt':
      return { ...s, initialPrompt: undefined }
    case 'addMessage':
      return { ...s, chat: [...s.chat, a.message] }
    case 'setBusy':
      return { ...s, busy: a.busy }
    case 'openPreview':
      return { ...s, screen: 'preview' }
    case 'backToEditor':
      return { ...s, screen: 'editor', sheet: 'none' }
    case 'addToHome': {
      const saved = [s.draft, ...s.saved.filter((w) => w.id !== s.draft.id)]
      return { ...s, saved, sheet: 'howTo' }
    }
    case 'goHome':
      return { ...s, screen: 'home', sheet: 'none', initialPrompt: undefined }
    case 'openSheet':
      return { ...s, sheet: a.sheet }
    case 'closeSheet':
      return { ...s, sheet: 'none' }
  }
}

const Ctx = createContext<{ state: AppState; dispatch: (a: Action) => void } | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial)
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppProvider')
  return v
}
