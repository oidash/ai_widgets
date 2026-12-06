import type { CSSProperties, ReactNode } from 'react'
import { MessageCircle, Phone, Plus, Power, Video, Fan, Heater, ArrowUpRight, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import photo from '@/assets/widgets/photo.jpg'
import meeting from '@/assets/widgets/meeting.jpg'
import balance from '@/assets/widgets/balance.jpg'
import queue from '@/assets/widgets/queue.jpg'
import home from '@/assets/widgets/home.jpg'
import coverMain from '@/assets/widgets/cover-main.jpg'
import coverLeft from '@/assets/widgets/cover-left.jpg'
import coverRight from '@/assets/widgets/cover-right.jpg'
import avatar from '@/assets/widgets/avatar.jpg'

/**
 * Daria's custom widgets (her reference pictures, 2026-12-06). Drawn at real iOS size in points:
 * small 170×170, medium 364×170. Light / photo widgets are her picture as is; dark widgets are rebuilt in code
 * on a translucent dark frosted-glass background (GLASS), so whatever is behind shows through softly.
 */
export type CustomSize = 'S' | 'M'
export const CUSTOM_DIMS = { S: { w: 170, h: 170 }, M: { w: 364, h: 170 } } as const
/** iOS widget corner radius at these sizes */
export const CUSTOM_RADIUS = 24

const GLASS: CSSProperties = {
  background: 'rgba(28, 28, 30, 0.72)',
  backdropFilter: 'blur(24px) saturate(160%)',
  WebkitBackdropFilter: 'blur(24px) saturate(160%)',
  boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.14)',
}

const LIME = '#D9F99D'
const LILAC = '#E9B8F5'

/** Rounded widget surface: picture (`image`) or dark glass with children */
function Surface({ image, glass, className, children }: { image?: string; glass?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div
      className={cn('relative size-full overflow-hidden text-white', className)}
      style={{ borderRadius: CUSTOM_RADIUS, ...(glass ? GLASS : {}) }}
    >
      {image && <img src={image} alt="" draggable={false} className="absolute inset-0 size-full scale-[1.04] object-cover" />}
      {children}
    </div>
  )
}

/* ---------- small ---------- */

function Weather() {
  return (
    <Surface glass className="p-[15px]">
      <p className="text-[21px] leading-[1.17] font-semibold tracking-[-0.01em] text-white/45">
        It’s <span className="text-white">3°</span> now in <span style={{ color: LILAC }}>Tokyo.</span> Will be{' '}
        <span className="text-white">rainy and cold.</span>
      </p>
    </Surface>
  )
}

function Music() {
  return (
    <Surface glass className="flex flex-col items-center px-[11px] pt-[10px]">
      {/* Album stack: neighbours peek out behind the current cover */}
      <div className="relative h-[85px] w-[140px]">
        <img src={coverLeft} alt="" className="absolute top-[9px] left-0 h-[68px] w-[30px] rounded-l-[8px] object-cover opacity-90" />
        <img src={coverRight} alt="" className="absolute top-[9px] right-0 h-[68px] w-[30px] rounded-r-[8px] object-cover opacity-90" />
        <img src={coverMain} alt="" className="absolute top-0 left-[27px] h-[85px] w-[84px] rounded-[9px] object-cover shadow-[0_6px_14px_rgba(0,0,0,0.45)]" />
      </div>
      <div className="mt-[11px] text-[13px] font-semibold text-white/45">Drive - The Cars</div>
      <div className="mt-[9px] flex w-full items-center gap-[7px]">
        <div className="grid size-[38px] shrink-0 place-items-center rounded-full bg-black/40">
          <div className="grid size-[27px] place-items-center rounded-full" style={{ background: LIME }}>
            {/* Spotify-style waves */}
            <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="#111" strokeLinecap="round">
              <path d="M5 9.2c4.6-1.5 9.5-1.1 14 1.1" strokeWidth="2.1" />
              <path d="M6 12.6c3.8-1.1 7.7-.8 11.3.9" strokeWidth="1.8" />
              <path d="M7 15.8c3-.8 6-.6 8.6.7" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="flex h-[38px] flex-1 items-center gap-[6px] rounded-full bg-black/40 pr-[10px] pl-[5px]">
          <div className="grid size-[27px] shrink-0 place-items-center rounded-full" style={{ background: LILAC }}>
            <Play className="ml-[1px] size-[12px] fill-black/80 text-black/80" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[7.5px] leading-none font-semibold">Drive - The Cars</div>
            <div className="mt-[3px] h-[3px] rounded-full bg-white/25">
              <div className="h-full w-[68%] rounded-full bg-white" />
            </div>
            <div className="mt-[3px] flex justify-between text-[6.5px] leading-none text-white/60">
              <span>02:31</span>
              <span>03:34</span>
            </div>
          </div>
        </div>
      </div>
    </Surface>
  )
}

function Contact() {
  return (
    <Surface glass className="flex flex-col items-center pt-[14px]">
      <img src={avatar} alt="" className="size-[54px] rounded-full object-cover shadow-[0_6px_14px_rgba(0,0,0,0.35)]" />
      <div className="mt-[9px] text-[18px] leading-none font-bold text-white/85">Zion Carter</div>
      <div className="mt-[5px] text-[12.5px] leading-none font-semibold text-white/40">best dude</div>
      <div className="mt-[11px] flex gap-[10px]">
        {[Phone, MessageCircle, Video].map((Icon, i) => (
          <div key={i} className="grid size-[36px] place-items-center rounded-full bg-black/35 shadow-[0_4px_10px_rgba(0,0,0,0.25)]">
            <Icon className="size-[16px]" style={{ color: LIME, fill: LIME }} strokeWidth={1.5} />
          </div>
        ))}
      </div>
    </Surface>
  )
}

/* ---------- medium ---------- */

function Thermostat() {
  // Half-ring of the dial: blue (cool) → orange/red (warm), knob at the current value
  const r = 112
  const cx = 182
  const cy = 156
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`
  const a = Math.PI * 0.22 // knob angle from the right end
  const kx = cx + r * Math.cos(a)
  const ky = cy - r * Math.sin(a)
  return (
    <Surface glass>
      <svg viewBox="0 0 364 170" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="thermo" x1="0" x2="1">
            <stop offset="0" stopColor="#60A5FA" stopOpacity="0.15" />
            <stop offset="0.25" stopColor="#60A5FA" />
            <stop offset="0.62" stopColor="#3B82F6" />
            <stop offset="0.78" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#DC2626" stopOpacity="0.6" />
          </linearGradient>
          <filter id="thermo-glow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <path d={arc} fill="none" stroke="url(#thermo)" strokeWidth="26" opacity="0.55" filter="url(#thermo-glow)" />
        <path d={arc} fill="none" stroke="url(#thermo)" strokeWidth="20" />
        <circle cx={kx} cy={ky} r="11" fill="#fff" />
        <circle cx={kx} cy={ky} r="16" fill="#fff" opacity="0.35" filter="url(#thermo-glow)" />
      </svg>
      <div className="absolute inset-x-0 top-[62px] text-center">
        <div className="text-[46px] leading-none font-semibold tracking-tight text-white/85">58</div>
        <div className="mt-[4px] text-[13px] font-medium text-white/50">Living Room</div>
      </div>
      <div className="absolute top-[11px] left-[13px] grid size-[30px] place-items-center rounded-full bg-white/10">
        <Fan className="size-[16px] text-white/90" />
      </div>
      <div className="absolute top-[12px] right-[16px] text-[17px] font-medium text-white/60">°C</div>
      <div className="absolute bottom-[11px] left-[13px] grid h-[30px] w-[44px] place-items-center rounded-full bg-sky-400/15 shadow-[inset_0_0_0_0.5px_rgba(125,211,252,0.4)]">
        <Heater className="size-[15px] text-white/90" />
      </div>
      <div className="absolute right-[13px] bottom-[11px] grid h-[30px] w-[44px] place-items-center rounded-full bg-red-600/45 shadow-[inset_0_0_0_0.5px_rgba(248,113,113,0.5)]">
        <Power className="size-[15px] text-white" />
      </div>
    </Surface>
  )
}

function Calendar() {
  const events = [
    { title: 'Main job work session', time: '12:30 - 4:30 PM', bg: 'rgba(74, 222, 128, 0.28)' },
    { title: 'UI Demo', time: '5:30 - 6 PM', bg: 'rgba(255,255,255,0.14)' },
    { title: 'Daily', time: '7 - 7:15 PM', bg: 'rgba(255,255,255,0.1)' },
  ]
  const pct = 0.82
  const c = 2 * Math.PI * 15
  return (
    <Surface glass className="flex gap-[10px] py-[10px] pr-[10px] pl-[15px]">
      <div className="flex w-[64px] shrink-0 flex-col">
        <div className="text-[13px] font-medium text-white/50">Wed</div>
        <div className="text-[27px] leading-[1.1] font-bold">26</div>
        <div className="mt-[5px] flex items-center gap-[2px] text-[11px] text-white/60">
          <ArrowUpRight className="size-[12px] text-green-400" /> in 45m
        </div>
        <div className="relative mt-auto size-[38px]">
          <svg viewBox="0 0 38 38" className="size-full -rotate-90">
            <circle cx="19" cy="19" r="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
            <circle cx="19" cy="19" r="15" fill="none" stroke="#4ADE80" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-[11px] font-semibold">82</div>
        </div>
      </div>
      <div className="relative flex flex-1 flex-col gap-[5px] overflow-hidden">
        {events.map((e) => (
          <div key={e.title} className="shrink-0 rounded-[11px] px-[11px] py-[6px]" style={{ background: e.bg }}>
            <div className="text-[12.5px] leading-tight font-medium">{e.title}</div>
            <div className="text-[11px] leading-tight text-white/55">{e.time}</div>
          </div>
        ))}
        <div className="absolute right-[2px] bottom-[14px] grid size-[38px] place-items-center rounded-full bg-neutral-900 shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
          <Plus className="size-[20px]" />
        </div>
      </div>
    </Surface>
  )
}

export type CustomWidgetDef = { id: string; size: CustomSize; title: string; Component: () => ReactNode }

/** All custom widgets. Add new ones here (square → 'S', horizontal → 'M'). */
export const CUSTOM_WIDGETS: CustomWidgetDef[] = [
  { id: 'weather', size: 'S', title: 'Weather', Component: Weather },
  { id: 'photo', size: 'S', title: 'Photo', Component: () => <Surface image={photo} /> },
  { id: 'music', size: 'S', title: 'Music', Component: Music },
  { id: 'meeting', size: 'S', title: 'Meeting', Component: () => <Surface image={meeting} /> },
  { id: 'contact', size: 'S', title: 'Contact', Component: Contact },
  { id: 'balance', size: 'S', title: 'Balance', Component: () => <Surface image={balance} /> },
  { id: 'queue', size: 'M', title: 'Podcasts', Component: () => <Surface image={queue} /> },
  { id: 'thermostat', size: 'M', title: 'Thermostat', Component: Thermostat },
  { id: 'home', size: 'M', title: 'Home', Component: () => <Surface image={home} /> },
  { id: 'calendar', size: 'M', title: 'Calendar', Component: Calendar },
]

export const customById = (id: string) => CUSTOM_WIDGETS.find((w) => w.id === id)
