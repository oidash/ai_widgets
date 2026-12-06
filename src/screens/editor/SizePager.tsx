import type { WidgetSize } from '../../data/types'
import s from './SizePager.module.css'

const sizes: WidgetSize[] = ['S', 'M', 'L']

/** S/M/L switch under the widget. Placeholder: dots-style segmented control. */
export function SizePager({ value, onChange }: { value: WidgetSize; onChange: (v: WidgetSize) => void }) {
  return (
    <div className={s.root} role="tablist">
      {sizes.map((size) => (
        <button key={size} role="tab" aria-selected={size === value} className={size === value ? s.active : s.item} onClick={() => onChange(size)}>
          {size}
        </button>
      ))}
    </div>
  )
}
