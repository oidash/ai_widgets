import { useApp } from '../app/store'
import { WidgetView } from '../components/WidgetView'
import { Button } from '../components/Button'
import s from './PreviewScreen.module.css'

/**
 * Screen 4. Widget on a Home Screen-like wallpaper, one CTA.
 * Tap the widget / "Изменить" to go back to the editor.
 */
export function PreviewScreen() {
  const { state, dispatch } = useApp()
  return (
    <div className={s.root}>
      <nav className={s.nav}>
        <button className={s.edit} onClick={() => dispatch({ type: 'backToEditor' })}>Изменить</button>
      </nav>
      <div className={s.stage}>
        <WidgetView spec={state.draft} onClick={() => dispatch({ type: 'backToEditor' })} />
      </div>
      <div className={s.footer}>
        <Button className={s.cta} onClick={() => dispatch({ type: 'addToHome' })}>Добавить на экран Домой</Button>
      </div>
    </div>
  )
}
