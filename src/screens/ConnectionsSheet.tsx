import { useApp } from '../app/store'
import { Sheet } from '../components/Sheet'
import s from './ConnectionsSheet.module.css'

/** Quiet "Подключения" (data sources). Mock list; permissions are asked in chat when needed. */
const sources = [
  { name: 'Геопозиция', on: true },
  { name: 'Календарь', on: false },
  { name: 'Здоровье', on: false },
  { name: 'Фото', on: false },
]

export function ConnectionsSheet() {
  const { dispatch } = useApp()
  return (
    <Sheet onClose={() => dispatch({ type: 'closeSheet' })}>
      <h2 className={s.title}>Подключения</h2>
      <ul className={s.list}>
        {sources.map((x) => (
          <li key={x.name} className={s.row}>
            {x.name}
            <span className={s.state}>{x.on ? 'Включено' : 'Спросим, когда понадобится'}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
