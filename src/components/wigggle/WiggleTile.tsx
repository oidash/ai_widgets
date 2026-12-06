import { widgetById } from './registry'
import { cn } from '@/lib/utils'
import { TooltipProvider } from './ui/tooltip'

/**
 * wigggle-ui "sm" widgets are 192×192 (size-48). Renders one scaled to `size` px, non-interactive.
 * Elevation: Tailwind's shadow-xl replaces the widget's own shadow-md on every widget.
 */
export const WIGGLE_PX = 192

export function WiggleTile({ id, size, className }: { id: string; size: number; className?: string }) {
  const w = widgetById(id)
  if (!w) return null
  const scale = size / WIGGLE_PX
  return (
    <div style={{ width: size, height: size }} className={cn('relative shrink-0 text-left', className)}>
      <div style={{ width: WIGGLE_PX, height: WIGGLE_PX, transform: `scale(${scale})` }} className="pointer-events-none absolute top-0 left-0 origin-top-left select-none [&>*]:!shadow-xl">
        <TooltipProvider>
          <w.Component />
        </TooltipProvider>
      </div>
    </div>
  )
}
