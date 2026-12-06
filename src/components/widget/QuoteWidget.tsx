import flowers from '@/assets/widgets/flowers.jpg'
import sheep from '@/assets/sheep.jpg'
import type { WidgetSpec } from '@/data/types'

/** Default quote of Daria's "tulips" gallery widget */
export const DEFAULT_QUOTE = 'Bloom where you are planted.'

/**
 * The gallery's flowers quote widget (medium, 364×170) as an editable demo widget:
 *   "Use a random photo" → options.photo = 'sheep' (Daria's photo)
 *   "Write my own quote" → bot asks for it → options.text = what the user typed, same font
 */
export function QuoteWidget({ spec }: { spec: WidgetSpec }) {
  const text = (spec.options.text as string | undefined) ?? DEFAULT_QUOTE
  const sheepOn = spec.options.photo === 'sheep'
  // Longer quotes step down a little so they still fit inside the paddings
  const size = text.length > 44 ? 19 : text.length > 30 ? 21 : 24
  return (
    <div className="relative size-full overflow-hidden rounded-[22px] text-white">
      <img src={flowers} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <img
        src={sheep}
        alt=""
        draggable={false}
        className="absolute inset-0 size-full object-cover transition-opacity duration-700"
        style={{ objectPosition: '50% 62%', opacity: sheepOn ? 1 : 0 }}
      />
      {sheepOn && <div className="absolute inset-0 bg-black/10" />}
      <div className="absolute inset-0 grid place-items-center p-4 text-center">
        <p
          className="max-w-[300px] text-balance font-sans leading-[1.15] font-semibold tracking-[-0.02em] text-white/75 [text-shadow:0_1px_10px_rgba(0,0,0,0.15)]"
          style={{ fontSize: size }}
        >
          {text}
        </p>
      </div>
    </div>
  )
}
