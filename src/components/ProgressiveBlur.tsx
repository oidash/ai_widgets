import { cn } from '@/lib/utils'

/**
 * Progressive blur edge (detail.design "Progressive Blur Edge" technique):
 * a stack of backdrop-blur layers, each stronger than the last and masked to its own band,
 * so content gets gradually blurrier towards the edge instead of fading to white.
 */
export function ProgressiveBlur({ side = 'bottom', height = 120, layers = 7, bleed = 0, className }: {
  side?: 'top' | 'bottom'
  height?: number
  layers?: number
  /** px the effect extends past the left/right and outer edge (needs a white area there, see HomeScreen) */
  bleed?: number
  className?: string
}) {
  const dir = side === 'bottom' ? 'to bottom' : 'to top'
  const band = 100 / layers
  return (
    <div
      aria-hidden
      className={cn('pointer-events-none absolute z-20', className)}
      style={{ height: height + bleed, left: -bleed, right: -bleed, [side]: -bleed }}
    >
      {Array.from({ length: layers }, (_, i) => {
        // Each layer: blur doubles; visible from its band start, fully on one band later
        const blur = 0.5 * 2 ** i
        const start = i * band
        const mask = `linear-gradient(${dir}, transparent ${start}%, #000 ${start + band}%, #000 ${Math.min(100, start + band * 2)}%, ${i === layers - 1 ? '#000' : 'transparent'} ${Math.min(100, start + band * 3)}%)`
        return (
          <div
            key={i}
            className="absolute inset-0"
            style={{ backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, maskImage: mask, WebkitMaskImage: mask }}
          />
        )
      })}
    </div>
  )
}
