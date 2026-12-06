import type { WidgetSpec } from '../data/types'
import s from './WidgetView.module.css'

/**
 * Renders a widget at real iOS size (S 170x170, M 364x170, L 364x382).
 * Placeholder content per kind; the "Widget rendering" thread replaces it.
 */
export function WidgetView({ spec, scale = 1, onClick }: { spec: WidgetSpec; scale?: number; onClick?: () => void }) {
  const dark = spec.background !== '#ffffff'
  return (
    <div
      className={`${s.widget} ${s[spec.size]}`}
      style={{ background: spec.background, color: dark ? '#fff' : 'var(--label)', zoom: scale }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      <div className={s.title}>{spec.title}</div>
      {spec.kind === 'weather' && <div className={s.big}>{String(spec.options.temp ?? '')}°</div>}
      {spec.kind === 'steps' && <div className={s.big}>{String(spec.options.steps ?? '')}</div>}
      {spec.kind === 'blank' && <div className={s.hint}>Опишите, что показать</div>}
      {spec.options.forecastDays ? <div className={s.hint}>Прогноз на {String(spec.options.forecastDays)} дней</div> : null}
    </div>
  )
}
