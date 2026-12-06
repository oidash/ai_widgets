export type WidgetSize = 'S' | 'M' | 'L'

/** Everything needed to render a widget. The AI "edits" this object. */
export interface WidgetSpec {
  id: string
  kind: 'weather' | 'calendar' | 'steps' | 'quote' | 'photo' | 'battery' | 'blank'
  title: string
  size: WidgetSize
  /** CSS background: color, gradient or url(...) */
  background: string
  /** Extra kind-specific options (forecastDays, photo, city...) */
  options: Record<string, unknown>
  /** If set, render this wigggle-ui widget (see components/wigggle/registry) instead of the placeholder */
  wiggleId?: string
  /** If set, render this custom widget (see components/custom/widgets) — takes priority over wiggleId */
  customId?: string
}

/** System permissions the scripted AI can ask for (shown in a bottom drawer). */
export type Permission = 'location' | 'photos' | 'calendar' | 'health'

export interface ChatMessage {
  id: string
  from: 'user' | 'ai'
  text: string
}
