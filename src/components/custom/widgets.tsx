import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowUpRight, CalendarClock, CreditCard, Fan, House, MessageCircle, Pencil, Phone, Play, Plus, Power, Settings, Sparkles, TrendingUp, Video, Wifi, Waves } from 'lucide-react'
import { cn } from '@/lib/utils'
import photo from '@/assets/widgets/photo.jpg'
import meetingPhoto from '@/assets/widgets/meeting-photo.jpg'
import coverMain from '@/assets/widgets/cover-main.jpg'
import coverLeft from '@/assets/widgets/cover-left.jpg'
import coverRight from '@/assets/widgets/cover-right.jpg'
import sea from '@/assets/widgets/sea.jpg'
import pod1 from '@/assets/widgets/pod-1.jpg'
import pod2 from '@/assets/widgets/pod-2.jpg'
import pod3 from '@/assets/widgets/pod-3.jpg'
import avW44 from '@/assets/widgets/av-women-44.jpg'
import avM32 from '@/assets/widgets/av-men-32.jpg'
import avW68 from '@/assets/widgets/av-women-68.jpg'
import avM75 from '@/assets/widgets/av-men-75.jpg'
import avW12 from '@/assets/widgets/av-women-12.jpg'
import avM46 from '@/assets/widgets/av-men-46.jpg'
import avW90 from '@/assets/widgets/av-women-90.jpg'
import avM8 from '@/assets/widgets/av-men-8.jpg'
import { widgetById } from '@/components/wigggle/registry'
import { TooltipProvider } from '@/components/wigggle/ui/tooltip'

/**
 * Photos (2026-12-06): dog + restaurant from Unsplash (free licence), album / podcast covers from iTunes artwork,
 * avatars from randomuser.me. Avatars are shuffled per page load.
 */
const mix = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5)
const MEN = mix([avM32, avM75, avM46, avM8])
const WOMEN = mix([avW44, avW68, avW12, avW90])
const AVATARS = mix([...MEN, ...WOMEN])
const avatar = MEN[0] // Zion
const meetingAvatar = MEN[1] // Jack
const memojiDavid = MEN[2]
const memojiSara = WOMEN[0]

/**
 * Daria's custom widgets (after her reference pictures, 2026-12-06), all built in code on the iOS widget grid.
 * Only real photos (dog, place, covers, avatars) are images.
 *
 * iOS rules used everywhere:
 * - sizes in points: small 170×170, medium 364×170; corner radius R = 22
 * - content margin PAD = 16 on every side, nothing touches the edge
 * - nested surfaces (cards, photos, buttons) sit INSET = 12 from the edge with radius R − INSET (concentric,
 *   like SwiftUI ContainerRelativeShape), or are capsules
 * - dark widgets: translucent dark frosted glass (GLASS), per Daria
 */
export type CustomSize = 'S' | 'M'
export const CUSTOM_DIMS = { S: { w: 170, h: 170 }, M: { w: 364, h: 170 } } as const
export const CUSTOM_RADIUS = 22
const PAD = 16
const INSET = 12
const INNER_R = CUSTOM_RADIUS - INSET

const GLASS: CSSProperties = {
  background: 'rgba(28, 28, 30, 0.72)',
  backdropFilter: 'blur(24px) saturate(160%)',
  WebkitBackdropFilter: 'blur(24px) saturate(160%)',
  boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.14)',
}
/** Small dark glass for pills/buttons on top of photos */
const PILL_GLASS: CSSProperties = {
  background: 'rgba(30, 30, 30, 0.45)',
  backdropFilter: 'blur(12px) saturate(150%)',
  WebkitBackdropFilter: 'blur(12px) saturate(150%)',
  boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.18)',
}

const LIME = '#D9F99D'
const LILAC = '#E9B8F5'

function Surface({ style, glass, className, children }: { style?: CSSProperties; glass?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div
      className={cn('relative size-full overflow-hidden text-white', className)}
      style={{ borderRadius: CUSTOM_RADIUS, ...(glass ? GLASS : {}), ...style }}
    >
      {children}
    </div>
  )
}

/** Image cropped from Daria's picture; slight zoom hides the crop edges inside the rounded clip */
function Img({ src, className, style }: { src: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn('overflow-hidden', className)} style={style}>
      <img src={src} alt="" draggable={false} className="size-full scale-[1.06] object-cover" />
    </div>
  )
}

/* ---------------- small ---------------- */

function Weather() {
  return (
    <Surface glass style={{ padding: PAD }}>
      <p className="text-[20px] leading-[1.15] font-semibold tracking-[-0.01em] text-white/45">
        It’s <span className="text-white">3°</span> now in <span style={{ color: LILAC }}>Tokyo.</span> Will be{' '}
        <span className="text-white">rainy and cold.</span>
      </p>
    </Surface>
  )
}

function Photo() {
  return (
    <Surface>
      <img src={photo} alt="" draggable={false} className="absolute inset-0 size-full scale-[1.04] object-cover" />
      <div className="absolute grid size-[30px] place-items-center rounded-full bg-[#E8603C] shadow-[0_0_0_3px_rgba(20,20,20,0.85)]" style={{ top: INSET + 2, left: INSET + 2 }}>
        <Pencil className="size-[14px] fill-neutral-900 text-neutral-900" strokeWidth={1.5} />
      </div>
      <div className="absolute inset-x-0 flex justify-center" style={{ bottom: INSET }}>
        <div className="flex h-[26px] items-center gap-[5px] rounded-full px-[10px] text-[11px] font-semibold" style={PILL_GLASS}>
          <Sparkles className="size-[12px]" />
          suggested by AI
        </div>
      </div>
    </Surface>
  )
}

function Music() {
  return (
    <Surface glass className="flex flex-col items-center" style={{ padding: PAD }}>
      {/* Album stack: neighbours peek out behind the current cover */}
      <div className="relative h-[62px] w-full">
        <Img src={coverLeft} className="absolute top-[7px] left-[10px] h-[48px] w-[40px] rounded-[7px] opacity-80" />
        <Img src={coverRight} className="absolute top-[7px] right-[10px] h-[48px] w-[40px] rounded-[7px] opacity-80" />
        <Img src={coverMain} className="absolute top-0 left-1/2 h-[62px] w-[62px] -translate-x-1/2 rounded-[9px] shadow-[0_6px_14px_rgba(0,0,0,0.45)]" />
      </div>
      <div className="mt-[8px] text-[12px] leading-[16px] font-semibold text-white/50">Blinding Lights</div>
      <div className="mt-auto flex w-full items-center gap-[6px]">
        <div className="grid size-[36px] shrink-0 place-items-center rounded-full" style={{ background: LIME }}>
          <svg viewBox="0 0 24 24" className="size-[20px]" fill="none" stroke="#111" strokeLinecap="round">
            <path d="M5 9.2c4.6-1.5 9.5-1.1 14 1.1" strokeWidth="2.1" />
            <path d="M6 12.6c3.8-1.1 7.7-.8 11.3.9" strokeWidth="1.8" />
            <path d="M7 15.8c3-.8 6-.6 8.6.7" strokeWidth="1.5" />
          </svg>
        </div>
        <div className="flex h-[36px] min-w-0 flex-1 items-center gap-[6px] rounded-full bg-black/35 pr-[10px] pl-[4px]">
          <div className="grid size-[28px] shrink-0 place-items-center rounded-full" style={{ background: LILAC }}>
            <Play className="ml-[1px] size-[12px] fill-neutral-900 text-neutral-900" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="h-[3px] rounded-full bg-white/25">
              <div className="h-full w-[68%] rounded-full bg-white" />
            </div>
            <div className="mt-[4px] flex justify-between text-[8px] leading-none font-medium text-white/60">
              <span>2:31</span>
              <span>3:34</span>
            </div>
          </div>
        </div>
      </div>
    </Surface>
  )
}

function Meeting() {
  const m = INSET / 2 + 2
  return (
    <Surface className="flex flex-col text-neutral-900" style={{ background: LILAC }}>
      <div className="flex items-center gap-[8px]" style={{ padding: `${INSET}px ${PAD}px 0 ${INSET}px` }}>
        <Img src={meetingAvatar} className="size-[34px] shrink-0 rounded-full" />
        <div className="min-w-0">
          <div className="text-[15px] leading-[18px] font-bold">Meeting</div>
          <div className="truncate text-[11px] leading-[14px] font-semibold text-neutral-900/70">
            with <span className="text-[#C2410C]">@JackReed</span>
          </div>
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden" style={{ margin: `10px ${m}px ${m}px`, borderRadius: CUSTOM_RADIUS - m }}>
        <img src={meetingPhoto} alt="" draggable={false} className="absolute inset-0 size-full scale-[1.05] object-cover object-[50%_35%]" />
        <div className="absolute inset-x-0 flex justify-center text-white" style={{ bottom: 8 }}>
          <div className="flex h-[24px] items-center gap-[5px] rounded-full px-[9px] text-[11px] font-semibold" style={PILL_GLASS}>
            <CalendarClock className="size-[12px]" />
            12 Jan, 20:00
          </div>
        </div>
      </div>
    </Surface>
  )
}

function Contact() {
  return (
    <Surface glass className="flex flex-col items-center" style={{ padding: PAD }}>
      <Img src={avatar} className="size-[50px] shrink-0 rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.35)]" />
      <div className="mt-[7px] text-[16px] leading-[19px] font-bold text-white/90">Zion Carter</div>
      <div className="text-[12px] leading-[15px] font-semibold text-white/45">best dude</div>
      <div className="mt-auto flex gap-[9px]">
        {[Phone, MessageCircle, Video].map((Icon, i) => (
          <div key={i} className="grid size-[34px] place-items-center rounded-full bg-black/35">
            <Icon className="size-[15px]" style={{ color: LIME, fill: LIME }} strokeWidth={1.5} />
          </div>
        ))}
      </div>
    </Surface>
  )
}

function Balance() {
  return (
    <Surface className="flex flex-col items-center" style={{ background: 'linear-gradient(160deg, #B7C77E 0%, #93A85C 100%)' }}>
      <div
        className="relative shrink-0 overflow-hidden"
        style={{ margin: INSET, width: `calc(100% - ${INSET * 2}px)`, height: 82, borderRadius: INNER_R, padding: 10, background: 'linear-gradient(135deg, #A9BD6A 0%, #C7D68E 100%)', boxShadow: '0 6px 16px rgba(60,80,20,0.25), inset 0 0 0 0.5px rgba(255,255,255,0.35)' }}
      >
        <div className="flex items-start justify-between">
          <span className="text-[11px] leading-none font-semibold text-white/90">Balance</span>
          <span className="flex">
            <span className="size-[14px] rounded-full bg-[#EB001B]" />
            <span className="-ml-[6px] size-[14px] rounded-full bg-[#F79E1B]/90" />
          </span>
        </div>
        <div className="mt-[14px] text-[20px] leading-none font-bold">$450,80</div>
        <div className="mt-[5px] text-[8px] leading-none font-medium tracking-wide text-white/85">5294 •••• •••• 2468</div>
      </div>
      <div className="flex gap-[4px]">
        <span className="size-[4px] rounded-full bg-white" />
        <span className="size-[4px] rounded-full bg-white/50" />
        <span className="size-[4px] rounded-full bg-white/50" />
      </div>
      <div className="mt-auto flex h-[32px] items-center gap-[2px] rounded-full bg-neutral-900/85 p-[3px]" style={{ marginBottom: INSET }}>
        <div className="grid h-full w-[38px] place-items-center rounded-full" style={{ background: LILAC }}>
          <CreditCard className="size-[14px] text-neutral-900" />
        </div>
        <div className="grid h-full w-[38px] place-items-center">
          <TrendingUp className="size-[14px] text-white/60" />
        </div>
      </div>
    </Surface>
  )
}

/** Sea photo (Unsplash) with the live time in big digits on the sky */
function SeaClock() {
  const fmt = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 10_000)
    return () => clearInterval(t)
  }, [])
  return (
    <Surface>
      <img src={sea} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <div
        className="absolute inset-x-0 text-center text-[54px] leading-none font-semibold tracking-[-0.03em] tabular-nums [text-shadow:0_2px_12px_rgba(0,60,100,0.25)]"
        style={{ top: PAD + 2 }}
      >
        {time}
      </div>
    </Surface>
  )
}

/* ---------------- medium ---------------- */

function Queue() {
  const rows = [
    { cover: pod1, hosts: [AVATARS[4]], title: 'The Battle to Control the AI Race', show: 'The Daily' },
    { cover: pod2, hosts: [AVATARS[5], AVATARS[6]], title: 'Apple and OpenAI Make a Deal', show: 'Hard Fork' },
    { cover: pod3, hosts: [AVATARS[7], AVATARS[4], AVATARS[1]], title: 'How to Sleep Better Tonight', show: 'Huberman Lab' },
  ]
  return (
    <Surface className="flex gap-[14px] text-neutral-900" style={{ background: '#F7F7F7', padding: PAD }}>
      <div className="flex w-[64px] shrink-0 flex-col">
        <div className="size-[28px] rounded-full bg-neutral-300/70" />
        <div className="mt-auto font-mono text-[12px] leading-none text-neutral-400">08</div>
        <div className="mt-[4px] origin-left scale-x-[0.82] text-[26px] leading-none font-black tracking-tight">Queue</div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        {rows.map((r) => (
          <div key={r.title} className="flex items-center gap-[10px]">
            <Img src={r.cover} className="size-[38px] shrink-0 rounded-[8px] shadow-[0_1px_3px_rgba(0,0,0,0.15)]" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] leading-[16px] font-semibold">{r.title}</div>
              <div className="flex items-center gap-[4px]">
                <span className="flex shrink-0">
                  {r.hosts.map((h, i) => (
                    <img key={i} src={h} alt="" className="size-[13px] rounded-full object-cover ring-1 ring-[#F7F7F7]" style={{ marginLeft: i ? -4 : 0 }} />
                  ))}
                </span>
                <span className="truncate text-[12px] leading-[15px] text-neutral-400">{r.show}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Surface>
  )
}

function Thermostat() {
  // Half-ring dial: blue (cool) → orange/red (warm), knob at the current value. Kept inside the 16pt margins.
  const r = 102
  const cx = 182
  const cy = 148
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`
  const a = Math.PI * 0.24
  const kx = cx + r * Math.cos(a)
  const ky = cy - r * Math.sin(a)
  const corner = 'absolute grid h-[30px] w-[44px] place-items-center rounded-full'
  return (
    <Surface glass>
      <svg viewBox="0 0 364 170" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="thermo" x1="0" x2="1">
            <stop offset="0" stopColor="#60A5FA" stopOpacity="0.15" />
            <stop offset="0.25" stopColor="#60A5FA" />
            <stop offset="0.6" stopColor="#3B82F6" />
            <stop offset="0.78" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#DC2626" stopOpacity="0.6" />
          </linearGradient>
          <filter id="thermo-glow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <path d={arc} fill="none" stroke="url(#thermo)" strokeWidth="22" opacity="0.5" filter="url(#thermo-glow)" />
        <path d={arc} fill="none" stroke="url(#thermo)" strokeWidth="16" strokeLinecap="round" />
        <circle cx={kx} cy={ky} r="15" fill="#fff" opacity="0.35" filter="url(#thermo-glow)" />
        <circle cx={kx} cy={ky} r="10" fill="#fff" />
      </svg>
      <div className="absolute inset-x-0 top-[64px] text-center">
        <div className="text-[42px] leading-none font-semibold tracking-tight text-white/90">58</div>
        <div className="mt-[3px] text-[12px] font-medium text-white/50">Living Room</div>
      </div>
      <div className={cn(corner, 'w-[30px] bg-white/12')} style={{ top: INSET, left: INSET }}>
        <Fan className="size-[16px] text-white/90" />
      </div>
      <div className="absolute text-[15px] leading-none font-medium text-white/60" style={{ top: PAD, right: PAD }}>°C</div>
      <div className={cn(corner, 'bg-sky-400/15 shadow-[inset_0_0_0_0.5px_rgba(125,211,252,0.4)]')} style={{ bottom: INSET, left: INSET }}>
        <Waves className="size-[15px] rotate-90 text-white/90" />
      </div>
      <div className={cn(corner, 'bg-red-600/45 shadow-[inset_0_0_0_0.5px_rgba(248,113,113,0.5)]')} style={{ bottom: INSET, right: INSET }}>
        <Power className="size-[15px] text-white" />
      </div>
    </Surface>
  )
}

function HomeStatus() {
  const rows = [
    { img: memojiSara, bg: '#F4B6B6', text: 'Sara’s iPhone connected to home Wi-Fi', badge: true },
    { img: memojiDavid, bg: '#E5E5E5', text: 'UberEats (David) is 12 minutes away', badge: false },
  ]
  const btn = 'grid h-[30px] w-[44px] place-items-center rounded-full bg-white/12 shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.25)]'
  return (
    <Surface
      className="flex flex-col gap-[8px]"
      style={{ padding: INSET, background: 'linear-gradient(180deg, rgba(70,110,60,0.88) 0%, rgba(120,130,55,0.85) 100%)', backdropFilter: GLASS.backdropFilter, WebkitBackdropFilter: GLASS.WebkitBackdropFilter, boxShadow: GLASS.boxShadow }}
    >
      {rows.map((r) => (
        <div key={r.text} className="flex h-[46px] shrink-0 items-center gap-[10px] bg-black/20 px-[8px]" style={{ borderRadius: INNER_R }}>
          <div className="relative shrink-0">
            <Img src={r.img} className="size-[28px] rounded-full" style={{ background: r.bg }} />
            {r.badge && (
              <div className="absolute -right-[3px] -bottom-[3px] grid size-[14px] place-items-center rounded-full bg-[#3B82F6] ring-2 ring-[#3d5f36]">
                <Wifi className="size-[8px]" strokeWidth={3} />
              </div>
            )}
          </div>
          <span className="truncate text-[13px] font-medium">{r.text}</span>
        </div>
      ))}
      <div className="mt-auto flex justify-between">
        <div className={btn}>
          <House className="size-[16px]" />
        </div>
        <div className={btn}>
          <Settings className="size-[16px]" />
        </div>
      </div>
    </Surface>
  )
}

function Calendar() {
  const events = [
    { title: 'Main job work session', time: '12:30 – 4:30 PM', bg: 'rgba(74, 222, 128, 0.28)' },
    { title: 'UI Demo', time: '5:30 – 6 PM', bg: 'rgba(255,255,255,0.13)' },
    { title: 'Daily', time: '7 – 7:15 PM', bg: 'rgba(255,255,255,0.09)' },
  ]
  const pct = 0.82
  const c = 2 * Math.PI * 14
  return (
    <Surface glass className="flex gap-[12px]" style={{ padding: `${INSET}px ${INSET}px ${INSET}px ${PAD}px` }}>
      <div className="flex w-[60px] shrink-0 flex-col" style={{ paddingTop: PAD - INSET, paddingBottom: PAD - INSET }}>
        <div className="text-[13px] leading-none font-semibold text-red-400">WED</div>
        <div className="mt-[2px] text-[28px] leading-none font-bold">26</div>
        <div className="mt-[6px] flex items-center gap-[2px] text-[11px] text-white/60">
          <ArrowUpRight className="size-[12px] text-green-400" /> in 45m
        </div>
        <div className="relative mt-auto size-[36px]">
          <svg viewBox="0 0 36 36" className="size-full -rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
            <circle cx="18" cy="18" r="14" fill="none" stroke="#4ADE80" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-[11px] font-semibold">82</div>
        </div>
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col gap-[4px]">
        {events.map((e) => (
          <div key={e.title} className="flex flex-1 flex-col justify-center px-[10px]" style={{ background: e.bg, borderRadius: INNER_R }}>
            <div className="truncate text-[12.5px] leading-[15px] font-semibold">{e.title}</div>
            <div className="text-[11px] leading-[14px] text-white/55">{e.time}</div>
          </div>
        ))}
        <div className="absolute right-[6px] bottom-[6px] grid size-[34px] place-items-center rounded-full bg-neutral-900 shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
          <Plus className="size-[18px]" />
        </div>
      </div>
    </Surface>
  )
}

/** Calendar from wigggle-ui (md-calendar-02, Daria's library), stretched onto the iOS medium size */
function WiggleCalendar() {
  const w = widgetById('md-calendar-02')
  if (!w) return null
  const scale = CUSTOM_DIMS.M.h / 192
  return (
    <Surface className="bg-white text-neutral-900">
      <div
        className="absolute top-0 left-0 origin-top-left [&>*]:!size-full [&>*]:!rounded-none [&>*]:!border-0 [&>*]:!shadow-none"
        style={{ width: CUSTOM_DIMS.M.w / scale, height: 192, transform: `scale(${scale})` }}
      >
        <TooltipProvider>
          <w.Component />
        </TooltipProvider>
      </div>
    </Surface>
  )
}

export type CustomWidgetDef = { id: string; size: CustomSize; title: string; Component: () => ReactNode }

/** All custom widgets. Add new ones here (square → 'S', horizontal → 'M'). */
export const CUSTOM_WIDGETS: CustomWidgetDef[] = [
  { id: 'weather', size: 'S', title: 'Weather', Component: Weather },
  { id: 'photo', size: 'S', title: 'Photo', Component: Photo },
  { id: 'music', size: 'S', title: 'Music', Component: Music },
  { id: 'meeting', size: 'S', title: 'Meeting', Component: Meeting },
  { id: 'contact', size: 'S', title: 'Contact', Component: Contact },
  { id: 'balance', size: 'S', title: 'Balance', Component: Balance },
  { id: 'sea', size: 'S', title: 'Sea clock', Component: SeaClock },
  { id: 'queue', size: 'M', title: 'Podcasts', Component: Queue },
  { id: 'thermostat', size: 'M', title: 'Thermostat', Component: Thermostat },
  { id: 'home', size: 'M', title: 'Home', Component: HomeStatus },
  { id: 'calendar', size: 'M', title: 'Calendar', Component: Calendar },
  { id: 'month', size: 'M', title: 'Month', Component: WiggleCalendar },
]

export const customById = (id: string) => CUSTOM_WIDGETS.find((w) => w.id === id)
