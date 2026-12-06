import { Cloud, CloudRain, CloudSun, Navigation, Sun, type LucideIcon } from 'lucide-react'
import dogPhoto from '@/assets/widgets/photo.jpg'
import type { WidgetSpec } from '@/data/types'

/**
 * The demo's only generated widget (medium, 364×170): Bangkok weather with a 7-day forecast.
 * Built up by the scripted prompts:
 *   1. "Make a weather widget"  → blue sky with a very translucent cloud
 *   2. "Add a photo of my dog"  → options.photo: the dog becomes the background, dimmed for legibility
 *   3. "Make the text brighter" → options.bright: every text and icon switches to the bright colour
 * Layout is a first pass; Daria will send the final look.
 */
const WEEK: { date: string; icon: LucideIcon; t: number }[] = [
  { date: 'Dec 8', icon: Sun, t: 33 },
  { date: 'Dec 9', icon: CloudSun, t: 32 },
  { date: 'Dec 10', icon: Cloud, t: 31 },
  { date: 'Dec 11', icon: CloudRain, t: 29 },
  { date: 'Dec 12', icon: CloudSun, t: 31 },
  { date: 'Dec 13', icon: Sun, t: 33 },
  { date: 'Dec 14', icon: Sun, t: 34 },
]

/** Bright text colour for step 3 */
export const BRIGHT_TEXT = '#FFE14D'

export function WeatherWidget({ spec }: { spec: WidgetSpec }) {
  const photo = !!spec.options.photo
  const bright = !!spec.options.bright
  const ink = bright ? BRIGHT_TEXT : '#ffffff'

  return (
    <div className="relative size-full overflow-hidden rounded-[22px]" style={{ color: ink, transition: 'color 600ms ease' }}>
      {/* Background: sky + translucent cloud, or the dog photo */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#2F80ED_0%,#56A8F5_55%,#8CC9FA_100%)]" />
      <svg aria-hidden viewBox="0 0 200 110" className="absolute -top-2 right-[-18px] w-[230px] opacity-[0.22] blur-[1.5px]">
        <path fill="#fff" d="M48 96c-22 0-38-14-38-32s16-31 35-31c4-18 21-31 41-31 19 0 35 11 40 27 3-1 7-2 11-2 22 0 40 16 40 36 0 18-15 33-35 33H48Z" />
      </svg>
      <img
        src={dogPhoto}
        alt=""
        className="absolute inset-0 size-full object-cover transition-opacity duration-700"
        style={{ opacity: photo ? 1 : 0, objectPosition: '50% 35%' }}
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.12)_45%,rgba(0,0,0,0.45)_100%)] transition-opacity duration-700"
        style={{ opacity: photo ? 1 : 0 }}
      />

      {/* Content on the iOS widget grid: 16pt margins */}
      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1 text-[15px] leading-none font-semibold">
              Bangkok <Navigation className="size-3 fill-current" strokeWidth={0} />
            </div>
            <div className="mt-1 text-[40px] leading-none font-light tracking-[-0.03em]">32°</div>
          </div>
          <div className="pt-0.5 text-right text-[12px] leading-tight font-medium opacity-90">
            <Sun className="ml-auto mb-1 size-4" strokeWidth={2.2} />
            Sunny<br />H:34° L:26°
          </div>
        </div>

        <div className="grid grid-cols-7">
          {WEEK.map(({ date, icon: Icon, t }) => (
            <div key={date} className="flex flex-col items-center gap-1">
              <span className="text-[10px] leading-none font-medium opacity-80">{date}</span>
              <Icon className="size-[18px]" strokeWidth={2} />
              <span className="text-[13px] leading-none font-semibold">{t}°</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
