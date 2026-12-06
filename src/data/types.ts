export type WidgetSize = 'S' | 'M' | 'L'

/** Everything needed to render a widget. The AI "edits" this object. */
export interface WidgetSpec {
  id: string
  kind: 'weather' | 'calendar' | 'steps' | 'quote' | 'blank'
  title: string
  size: WidgetSize
  /** CSS background: color, gradient or url(...) */
  background: string
  /** Extra kind-specific options (forecast days, photo, etc.) */
  options: Record<string, unknown>
}

export interface ChatMessage {
  id: string
  from: 'user' | 'ai'
  text: string
  /** Quick replies shown under an AI message */
  chips?: string[]
}
