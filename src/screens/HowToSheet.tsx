import { useApp } from '../app/store'
import { Sheet } from '../components/Sheet'
import { Button } from '../components/Button'
import s from './HowToSheet.module.css'

/**
 * Screen 5. iOS can't add widgets programmatically, so we show 3 short steps.
 * "Понятно" returns Home, where the "Мои" shelf now shows the widget.
 */
const steps = [
  'Нажмите и удерживайте пустое место на экране Домой',
  'Нажмите «Изменить» → «Добавить виджет»',
  'Найдите AI Widgets и выберите размер',
]

export function HowToSheet() {
  const { dispatch } = useApp()
  const done = () => dispatch({ type: 'goHome' })
  return (
    <Sheet onClose={done}>
      <h2 className={s.title}>Виджет сохранён</h2>
      <ol className={s.steps}>
        {steps.map((t, i) => (
          <li key={t} className={s.step}><span className={s.num}>{i + 1}</span>{t}</li>
        ))}
      </ol>
      <Button onClick={done}>Понятно</Button>
    </Sheet>
  )
}
