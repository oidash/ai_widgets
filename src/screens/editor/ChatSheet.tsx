import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { ChatMessage } from '../../data/types'
import s from './ChatSheet.module.css'

const COLLAPSE_PX = 80

/**
 * Non-modal chat sheet at the bottom of the editor.
 * Dragging the grabber down past COLLAPSE_PX (or tapping it) opens the preview.
 */
export function ChatSheet({ messages, busy, onSend, onCollapse }: {
  messages: ChatMessage[]
  busy: boolean
  onSend: (text: string) => void
  onCollapse: () => void
}) {
  const [text, setText] = useState('')
  const [dragY, setDragY] = useState(0)
  const startY = useRef<number | null>(null)
  const list = useRef<HTMLDivElement>(null)

  // Keep the latest message in view
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }) }, [messages.length, busy])

  const down = (e: PointerEvent) => { startY.current = e.clientY; (e.target as Element).setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => { if (startY.current !== null) setDragY(Math.max(0, e.clientY - startY.current)) }
  const up = () => {
    const tapped = dragY < 4
    if (dragY > COLLAPSE_PX || tapped) onCollapse()
    startY.current = null
    setDragY(0)
  }
  const submit = (t: string) => { if (t.trim() && !busy) { onSend(t.trim()); setText('') } }

  return (
    <div className={s.sheet} style={{ transform: `translateY(${dragY}px)`, transition: dragY ? 'none' : undefined }}>
      <div className={s.handle} onPointerDown={down} onPointerMove={move} onPointerUp={up}>
        <div className={s.grabber} />
      </div>

      <div ref={list} className={`${s.messages} no-scrollbar`}>
        {messages.length === 0 && <p className={s.empty}>Опишите, что изменить</p>}
        {messages.map((m) => (
          <div key={m.id} className={m.from === 'user' ? s.user : s.ai}>
            <div className={s.bubble}>{m.text}</div>
            {m.chips && (
              <div className={s.chips}>
                {m.chips.map((c) => <button key={c} className={s.chip} onClick={() => submit(c)}>{c}</button>)}
              </div>
            )}
          </div>
        ))}
        {busy && <div className={s.ai}><div className={s.bubble}>…</div></div>}
      </div>

      <form className={s.composer} onSubmit={(e) => { e.preventDefault(); submit(text) }}>
        <input className={s.input} placeholder="Что изменить?" value={text} onChange={(e) => setText(e.target.value)} />
        {text.trim() && <button className={s.send} aria-label="Отправить">↑</button>}
      </form>
    </div>
  )
}
