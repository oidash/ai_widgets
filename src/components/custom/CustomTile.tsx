import { cn } from '@/lib/utils'
import { CUSTOM_DIMS, CUSTOM_RADIUS, customById } from './widgets'

/**
 * A custom widget scaled to `width` px (height follows: square or 364:170), or fitted inside `fit`.
 * Non-interactive, with the same shadow-xl elevation the old widgets had.
 */
export function CustomTile({ id, width, fit, className }: { id: string; width?: number; fit?: { w: number; h: number }; className?: string }) {
  const w = customById(id)
  if (!w) return null
  const dims = CUSTOM_DIMS[w.size]
  const scale = fit ? Math.min(fit.w / dims.w, fit.h / dims.h) : (width ?? dims.w) / dims.w
  return (
    <div style={{ width: dims.w * scale, height: dims.h * scale }} className={cn('relative shrink-0 text-left', className)}>
      <div
        style={{ width: dims.w, height: dims.h, transform: `scale(${scale})`, borderRadius: CUSTOM_RADIUS }}
        className="pointer-events-none absolute top-0 left-0 origin-top-left shadow-xl select-none"
      >
        <w.Component />
      </div>
    </div>
  )
}
