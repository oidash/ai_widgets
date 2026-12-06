import { useEffect, useRef } from 'react'
import { useApp } from '../../app/store'
import { respond } from '../../data/aiScript'
import { WidgetView } from '../../components/WidgetView'
import { SizePager } from './SizePager'
import { ChatSheet } from './ChatSheet'
import s from './EditorScreen.module.css'

const GENERATION_MS = 1500

/**
 * Screens 2–3. Widget pinned on top, S/M/L pager under it, chat in a bottom sheet.
 * Generation reveal happens in place (placeholder pulse for now).
 * Drag the sheet down or tap the widget → full-screen preview.
 */
export function EditorScreen() {
  const { state, dispatch } = useApp()
  const started = useRef(false) // guards StrictMode double effect

  const send = (text: string) => {
    dispatch({ type: 'addMessage', message: { id: `m-${Date.now()}`, from: 'user', text } })
    dispatch({ type: 'setBusy', busy: true })
    const draft = state.draft
    setTimeout(() => {
      const r = respond(text, draft)
      if (r.patch) dispatch({ type: 'updateDraft', patch: r.patch })
      dispatch({ type: 'addMessage', message: { id: `m-${Date.now()}`, from: 'ai', text: r.text, chips: r.chips } })
      dispatch({ type: 'setBusy', busy: false })
    }, GENERATION_MS)
  }

  // Prompt typed on Home starts generation right away (once)
  useEffect(() => {
    if (state.initialPrompt && !started.current) {
      started.current = true
      dispatch({ type: 'consumePrompt' })
      send(state.initialPrompt)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={s.root}>
      <nav className={s.nav}>
        <button className={s.back} onClick={() => dispatch({ type: 'goHome' })}>‹ Назад</button>
      </nav>

      <div className={s.stage}>
        <div className={state.busy ? s.generating : undefined}>
          <WidgetView spec={state.draft} onClick={() => dispatch({ type: 'openPreview' })} />
        </div>
        <SizePager value={state.draft.size} onChange={(size) => dispatch({ type: 'updateDraft', patch: { size } })} />
      </div>

      <ChatSheet
        messages={state.chat}
        busy={state.busy}
        onSend={send}
        onCollapse={() => dispatch({ type: 'openPreview' })}
      />
    </div>
  )
}
