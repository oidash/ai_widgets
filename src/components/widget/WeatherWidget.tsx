import type { ReactNode } from 'react'
import dogPhoto from '@/assets/dog-aussie.jpg' // Daria's Australian shepherd with flowers (2026-12-07)
import type { WidgetSpec } from '@/data/types'

/**
 * The demo's only generated widget (medium, 364×170): Bangkok weather, built up by the scripted prompts:
 *   1. "Make a weather widget"   → layout "classic": city, temp, 7 columns (date / filled icon / temp), blue sky + soft cloud
 *   2. "Add a photo of my dog"   → options.photo: Daria's dog photo as background, progressively blurred at the bottom
 *                                  so the forecast sits on a frosted band (after the "Image Notes" reference)
 *   3. "Try a modern layout"     → options.layout = 'modern': date line, big 32°C, feels-like + high/low pills,
 *                                  weekday strip with today highlighted (after Daria's glass weather reference)
 *   4. "Make the text brighter"  → options.bright: all text and icons switch to the bright colour
 */

/** Bright text colour for the last step */
export const BRIGHT_TEXT = '#FFE14D'

type Icon = 'sun' | 'partly' | 'cloud' | 'rain'
const WEEK: { date: string; day: string; icon: Icon; t: number }[] = [
  { date: 'Dec 8', day: 'MON', icon: 'sun', t: 33 },
  { date: 'Dec 9', day: 'TUE', icon: 'partly', t: 32 },
  { date: 'Dec 10', day: 'WED', icon: 'cloud', t: 31 },
  { date: 'Dec 11', day: 'THU', icon: 'rain', t: 29 },
  { date: 'Dec 12', day: 'FRI', icon: 'partly', t: 31 },
  { date: 'Dec 13', day: 'SAT', icon: 'sun', t: 33 },
  { date: 'Dec 14', day: 'SUN', icon: 'sun', t: 34 },
]

export function WeatherWidget({ spec }: { spec: WidgetSpec }) {
  const photo = !!spec.options.photo
  const bright = !!spec.options.bright
  const modern = spec.options.layout === 'modern'
  const ink = bright ? BRIGHT_TEXT : '#ffffff'

  return (
    <div className="relative size-full overflow-hidden rounded-[22px]" style={{ color: ink, transition: 'color 600ms ease' }}>
      {/* Sky + very translucent cloud */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#2F80ED_0%,#56A8F5_55%,#8CC9FA_100%)]" />
      <svg aria-hidden viewBox="0 0 200 110" className="absolute -top-2 right-[-18px] w-[230px] opacity-[0.22] blur-[1.5px]">
        <path fill="#fff" d="M48 96c-22 0-38-14-38-32s16-31 35-31c4-18 21-31 41-31 19 0 35 11 40 27 3-1 7-2 11-2 22 0 40 16 40 36 0 18-15 33-35 33H48Z" />
      </svg>

      {/* Dog photo, frosted towards the bottom */}
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: photo ? 1 : 0 }}>
        <img src={dogPhoto} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: '50% 30%' }} />
        {/* progressive blur only in the modern layout (Daria) */}
        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: modern ? 1 : 0 }}>
          <BottomBlur />
        </div>
        {/* Darkened (Daria) so the white text reads on the bright grass */}
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.3)_0%,rgba(0,0,0,0)_45%,rgba(0,0,0,0.2)_100%)]" />
      </div>

      <div className="relative h-full p-4">{modern ? <Modern /> : <Classic />}</div>
    </div>
  )
}

/** First layout: city + temp top-left, 7 columns below */
function Classic() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1 text-[15px] leading-none font-semibold">
            Bangkok <PinArrow />
          </div>
          <div className="mt-1 text-[40px] leading-none font-light tracking-[-0.03em]">32°</div>
        </div>
        <div className="pt-0.5 text-right text-[12px] leading-tight font-medium opacity-90">
          <LineIcon kind="sun" className="mb-1 ml-auto size-[18px]" />
          Sunny<br />H:34° L:26°
        </div>
      </div>
      <div className="grid grid-cols-7">
        {WEEK.map(({ date, icon, t }) => (
          <div key={date} className="flex flex-col items-center gap-1">
            <span className="text-[10px] leading-none font-medium opacity-85">{date}</span>
            <LineIcon kind={icon} className="size-[18px]" />
            <span className="text-[13px] leading-none font-semibold">{t}°</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Second layout (Daria's modern reference): city, 32°C, feels-like + high/low pills, weekday strip */
function Modern() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1 text-[15px] leading-none font-semibold">Bangkok <PinArrow /></div>
          <div className="mt-2 -ml-1 flex items-start leading-[0.82]">
            <span className="text-[64px] font-semibold tracking-[-0.06em]">32°</span>
            <span className="mt-[8px] ml-0.5 text-[28px] leading-none font-extralight">C</span>
          </div>
        </div>
        <div className="flex flex-col items-start gap-1.5 pt-0.5">
          <WeatherIcon kind="sun" className="size-[20px]" />
          <span className="text-[12px] leading-none font-medium">Feels like 36°</span>
          <div className="flex gap-1">
            <Pill>↑ 34°</Pill>
            <Pill>↓ 26°</Pill>
          </div>
        </div>
      </div>
      <div className="flex items-end justify-between">
        {WEEK.map(({ day, icon, t }) => (
          <div key={day} className="flex w-[40px] flex-col items-center py-1.5">
            <span className="font-mono text-[10px] leading-none tracking-[0.06em] opacity-85">{day}</span>
            <WeatherIcon kind={icon} className="mt-[3px] size-[15px]" />
            <span className="mt-[5px] text-[11px] leading-none font-medium">{t}°</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const Pill = ({ children }: { children: ReactNode }) => (
  <span className="rounded-[9px] bg-black/20 px-2 py-1 text-[12px] leading-none font-semibold backdrop-blur-sm">{children}</span>
)

/** Progressive blur over the lower part of the photo (stack of masked backdrop blurs) */
function BottomBlur() {
  const layers = [1, 2, 4, 8, 12]
  return (
    <div aria-hidden className="absolute inset-x-0 bottom-0 h-[44%]">
      {layers.map((b, i) => {
        const start = (i / layers.length) * 100
        const mask = `linear-gradient(to bottom, transparent ${start}%, #000 ${Math.min(100, start + 20)}%)`
        return <div key={b} className="absolute inset-0" style={{ backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, maskImage: mask, WebkitMaskImage: mask }} />
      })}
    </div>
  )
}

const PinArrow = () => (
  <svg viewBox="0 0 12 12" className="size-3" aria-hidden><path fill="currentColor" d="M11 1 1 5.2l4.4 1.4L6.8 11 11 1Z" /></svg>
)

/** Minimal thin-line glyphs (classic layout) */
function LineIcon({ kind, className }: { kind: Icon; className?: string }) {
  const cloud = 'M7.5 18.5h9a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.6 1.4 2.9 2.9 0 0 0 .2 5.8Z'
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {kind === 'sun' && (
        <>
          <circle cx="12" cy="12" r="3.8" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M12 2.8v2" transform={`rotate(${a} 12 12)`} />
          ))}
        </>
      )}
      {kind === 'cloud' && <path d={cloud} />}
      {kind === 'partly' && (
        <>
          <path d="M5.2 10.4a3.6 3.6 0 0 1 6.3-3.6M8.6 3.2v1.4M3.6 8.2h1.4M4.9 4.5l1 1" />
          <path d={cloud} transform="translate(1 1)" />
        </>
      )}
      {kind === 'rain' && (
        <>
          <path d={cloud} transform="translate(0 -3)" />
          <path d="M9 18.5l-.8 2.2M12.5 18.5l-.8 2.2M16 18.5l-.8 2.2" />
        </>
      )}
    </svg>
  )
}

/** Filled weather glyphs (SF Symbols "fill" style) */
export function WeatherIcon({ kind, className }: { kind: Icon; className?: string }) {
  const sun = (
    <g fill="currentColor">
      <circle cx="12" cy="12" r="4.6" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="11.1" y="1.6" width="1.8" height="3.6" rx="0.9" transform={`rotate(${a} 12 12)`} />
      ))}
    </g>
  )
  const cloud = (dx = 0, dy = 0) => (
    <path fill="currentColor" transform={`translate(${dx} ${dy})`} d="M7.2 19.5h10.3a4.2 4.2 0 0 0 .5-8.4 5.6 5.6 0 0 0-10.7 1.6 3.4 3.4 0 0 0-.1 6.8Z" />
  )
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {kind === 'sun' && sun}
      {kind === 'cloud' && cloud(0, -1.5)}
      {kind === 'partly' && (
        <>
          {/* sun peeks out from behind the cloud, with a clear gap between them */}
          <mask id={`wx-gap-${kind}`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="#fff" />
            <path transform="translate(1.2 0.5)" d="M7.2 19.5h10.3a4.2 4.2 0 0 0 .5-8.4 5.6 5.6 0 0 0-10.7 1.6 3.4 3.4 0 0 0-.1 6.8Z" fill="#000" stroke="#000" strokeWidth="3" />
          </mask>
          <g mask={`url(#wx-gap-${kind})`}><g transform="translate(-2.6 -2.6) scale(0.78)">{sun}</g></g>
          {cloud(1.2, 0.5)}
        </>
      )}
      {kind === 'rain' && (
        <>
          {cloud(0, -4)}
          <g fill="currentColor">
            <rect x="8" y="17.5" width="1.7" height="4" rx="0.85" transform="rotate(15 8.85 19.5)" />
            <rect x="12" y="17.5" width="1.7" height="4" rx="0.85" transform="rotate(15 12.85 19.5)" />
            <rect x="16" y="17.5" width="1.7" height="4" rx="0.85" transform="rotate(15 16.85 19.5)" />
          </g>
        </>
      )}
    </svg>
  )
}
