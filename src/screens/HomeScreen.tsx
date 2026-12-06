import { useState } from 'react'
import { useApp } from '../app/store'
import { templates } from '../data/templates'
import { WidgetView } from '../components/WidgetView'
import s from './HomeScreen.module.css'

/**
 * Screen 1. Gallery carousel + "Опиши виджет" field. No tab bar.
 * "Подключения" is a quiet icon top right. "Мои" shelf appears after the first save.
 */
export function HomeScreen() {
  const { state, dispatch } = useApp()
  const [text, setText] = useState('')
  const submit = () => text.trim() && dispatch({ type: 'openEditor', prompt: text.trim() })

  return (
    <div className={s.root}>
      <header className={s.header}>
        <h1 className={s.title}>Виджеты</h1>
        <button className={s.iconBtn} aria-label="Подключения" onClick={() => dispatch({ type: 'openSheet', sheet: 'connections' })}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>
        </button>
      </header>

      <div className={s.scroll}>
        {state.saved.length > 0 && (
          <section>
            <h2 className={s.section}>Мои</h2>
            <div className={`${s.row} no-scrollbar`}>
              {state.saved.map((w) => (
                <WidgetView key={w.id} spec={w} scale={0.7} onClick={() => dispatch({ type: 'openEditor', widget: w })} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className={s.section}>Идеи</h2>
          <div className={`${s.row} no-scrollbar`}>
            {templates.map((t) => (
              <WidgetView key={t.id} spec={t} onClick={() => dispatch({ type: 'openEditor', widget: t })} />
            ))}
          </div>
        </section>
      </div>

      <form className={s.composer} onSubmit={(e) => { e.preventDefault(); submit() }}>
        <input
          className={s.input}
          placeholder="Опиши виджет"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {text.trim() && <button className={s.send} aria-label="Создать">↑</button>}
      </form>
    </div>
  )
}
