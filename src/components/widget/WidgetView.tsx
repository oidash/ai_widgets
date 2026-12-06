import type { WidgetSpec } from '@/data/types'
import { cn } from '@/lib/utils'
import { WiggleTile } from '@/components/wigggle/WiggleTile'
import { CustomTile } from '@/components/custom/CustomTile'
import { WeatherWidget } from './WeatherWidget'
import { QuoteWidget } from './QuoteWidget'

/** Real iOS widget sizes in points */
export const WIDGET_SIZE = { S: { w: 170, h: 170 }, M: { w: 364, h: 170 }, L: { w: 364, h: 382 } } as const

/**
 * Widget placeholder at real iOS size. `scale` only scales (layout box stays the same,
 * so wrap it in a box of the scaled size if it must take space). Content per kind is
 * a placeholder; the widget-rendering thread replaces it.
 */
export function WidgetView({ spec, scale = 1, busy = false, className, onClick }: {
  spec: WidgetSpec
  scale?: number
  busy?: boolean
  className?: string
  onClick?: () => void
}) {
  const { w, h } = WIDGET_SIZE[spec.size]
  if ((spec.kind === 'weather' || spec.kind === 'quote') && !spec.customId && !spec.wiggleId) {
    // The demo's generated widget (see WeatherWidget)
    return (
      <div style={{ width: w * scale, height: h * scale }} className={cn('relative shrink-0 transition-[width,height] duration-500 ease-ios', className)}>
        <div
          role={onClick ? 'button' : undefined}
          onClick={onClick}
          style={{ width: w, height: h, transform: `scale(${scale})` }}
          className={cn('absolute top-0 left-0 origin-top-left rounded-[22px] shadow-xl shadow-black/10 transition-transform duration-500 ease-ios', onClick && 'cursor-pointer')}
        >
          {spec.kind === 'quote' ? <QuoteWidget spec={spec} /> : <WeatherWidget spec={spec} />}
        </div>
      </div>
    )
  }
  if (spec.wiggleId || spec.customId) {
    // Real widget from wigggle-ui (square), centred in the iOS size box
    return (
      <div style={{ width: w * scale, height: h * scale }} className={cn('relative shrink-0 transition-[width,height] duration-500 ease-ios', className)}>
        <div
          role={onClick ? 'button' : undefined}
          onClick={onClick}
          style={{ width: w, height: h, transform: `scale(${scale})` }}
          className={cn('absolute top-0 left-0 flex origin-top-left items-center justify-center transition-transform duration-500 ease-ios', busy && 'animate-pulse', onClick && 'cursor-pointer')}
        >
          {spec.customId ? <CustomTile id={spec.customId} fit={{ w, h }} /> : <WiggleTile id={spec.wiggleId!} fit={{ w, h }} />}
        </div>
      </div>
    )
  }
  return (
    <div style={{ width: w * scale, height: h * scale }} className={cn('relative shrink-0 transition-[width,height] duration-500 ease-ios', className)}>
      <div
        role={onClick ? 'button' : undefined}
        onClick={onClick}
        style={{ width: w, height: h, background: spec.background, transform: `scale(${scale})` }}
        className={cn(
          'absolute top-0 left-0 flex origin-top-left flex-col gap-1 overflow-hidden rounded-[22px] p-4 text-white shadow-lg',
          'transition-[transform,width,height,background] duration-500 ease-ios',
          busy && 'animate-pulse',
          onClick && 'cursor-pointer active:opacity-90',
        )}
      >
        <div className="text-[15px] font-semibold">{spec.title}</div>
        {spec.kind === 'weather' && <div className="text-[44px] leading-none font-light tracking-tight">{String(spec.options.temp ?? '')}°</div>}
        {spec.kind === 'steps' && <div className="text-[36px] leading-none font-light">{String(spec.options.steps ?? '')}</div>}
        {/* Generic placeholder lines */}
        <div className="mt-auto flex flex-col gap-1.5 opacity-60">
          <div className="h-2 w-3/4 rounded-full bg-white/50" />
          <div className="h-2 w-1/2 rounded-full bg-white/40" />
        </div>
        {spec.options.forecastDays ? <div className="text-xs opacity-80">{String(spec.options.forecastDays)}-day forecast</div> : null}
        {spec.options.photo ? <div className="absolute top-3 right-3 rounded-full bg-black/30 px-2 py-0.5 text-[10px]">photo</div> : null}
      </div>
    </div>
  )
}
