import { WIGGLE_DIMS, widgetById } from './registry'
import { cn } from '@/lib/utils'
import { TooltipProvider } from './ui/tooltip'

/**
 * Renders a wigggle-ui widget scaled to `width` px (height follows its own aspect: sm/lg square, md 2:1),
 * non-interactive. `fit` instead fits it inside a w×h box.
 * Elevation: Tailwind's shadow-xl replaces the widget's own shadow-md on every widget.
 */
export function WiggleTile({ id, width, fit, className }: { id: string; width?: number; fit?: { w: number; h: number }; className?: string }) {
  const w = widgetById(id)
  if (!w) return null
  const dims = WIGGLE_DIMS[w.size]
  const scale = fit ? Math.min(fit.w / dims.w, fit.h / dims.h) : (width ?? dims.w) / dims.w
  return (
    <div style={{ width: dims.w * scale, height: dims.h * scale }} className={cn('relative shrink-0 text-left', className)}>
      <div style={{ width: dims.w, height: dims.h, transform: `scale(${scale})` }} className="pointer-events-none absolute top-0 left-0 origin-top-left select-none [&>*]:!shadow-xl">
        <TooltipProvider>
          <w.Component />
        </TooltipProvider>
      </div>
    </div>
  )
}
