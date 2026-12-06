import { useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft } from 'lucide-react'
import { motion } from 'motion/react'
import { useApp } from '@/app/store'
import { WIDGET_SIZE } from '@/components/widget/WidgetView'
import { WidgetStage } from '@/components/widget/WidgetStage'
import { HowToBlock } from './HowToBlock'
import { cn } from '@/lib/utils'

/** Panel height when collapsed; the chat starts below it. */
export const PANEL_COLLAPSED = 231 // about a quarter of the 844pt screen; grabber sits clear of the widget's shadow
const DRAG_THRESHOLD = 60

/** Widget fits these boxes; expanded = scale up only */
const fit = (size: keyof typeof WIDGET_SIZE, maxW: number, maxH: number, maxScale: number) =>
  Math.min(maxScale, maxW / WIDGET_SIZE[size].w, maxH / WIDGET_SIZE[size].h)

/**
 * Top panel of the chat screen, behaves like a sheet pulled from the top.
 * Collapsed: widget only. Expanded (tap the widget or drag/tap the grabber):
 * panel fills the screen, widget scales up, "Use widget" appears. "Use widget" reveals the
 * how-to block below. Drag the grabber up or tap the chevron to collapse.
 */
export function WidgetPanel() {
  const { state, dispatch } = useApp()
  const { expanded, used, draft, busy } = state
  const [dragY, setDragY] = useState(0)
  const start = useRef<number | null>(null)

  const setExpanded = (v: boolean) => dispatch({ type: 'setExpanded', expanded: v })
  const scale = expanded ? fit(draft.size, 350, 400, 1.7) : fit(draft.size, 262, 124, 1)

  const onDown = (e: PointerEvent) => { start.current = e.clientY; (e.currentTarget as Element).setPointerCapture(e.pointerId) }
  const onMove = (e: PointerEvent) => { if (start.current !== null) setDragY(e.clientY - start.current) }
  const onUp = () => {
    if (Math.abs(dragY) < 4) setExpanded(!expanded)           // tap on grabber toggles
    else if (!expanded && dragY > DRAG_THRESHOLD) setExpanded(true)
    else if (expanded && dragY < -DRAG_THRESHOLD) setExpanded(false)
    start.current = null
    setDragY(0)
  }

  // Height follows the finger while dragging
  const dragging = start.current !== null && dragY !== 0
  const height = expanded ? `calc(100% + ${Math.min(0, dragY)}px)` : `${PANEL_COLLAPSED + Math.max(0, dragY)}px`

  return (
    <section
      className={cn(
        'absolute inset-x-0 top-0 z-10 flex flex-col animate-in fade-in slide-in-from-top-4 duration-500 overflow-hidden rounded-b-[38px] bg-background shadow-[0_8px_30px_rgba(0,0,0,0.08)]',
        !dragging && 'transition-[height] duration-500 ease-ios',
      )}
      style={{ height }}
    >
      {/* Back floats top-left so the collapsed panel can spend its height on the widget */}
      <nav className="absolute top-safe-top left-0 z-10 flex h-11 items-center px-2">
        <button
          aria-label="Back"
          onClick={() => dispatch({ type: 'goHome' })}
          className="ml-2 grid size-10 place-items-center rounded-full bg-muted text-foreground transition-transform active:scale-90"
        >
          <ChevronLeft className="size-[22px] -translate-x-px" strokeWidth={2.2} />
        </button>
      </nav>

      <div className={cn('no-scrollbar flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto px-5', expanded ? 'pt-[calc(var(--safe-top)+52px)]' : 'pt-[calc(var(--safe-top)+4px)]')}>
        <WidgetStage spec={draft} scale={scale} busy={busy} onClick={() => !expanded && setExpanded(true)} />

        {expanded && (
          // Same look as Home's "Generate widget" CTA
          <motion.button
            whileTap={{ scale: 0.97 }}
            style={{ borderRadius: 999, backgroundColor: '#171717' }}
            className="flex h-16 w-full shrink-0 items-center justify-center gap-2 text-[18px] font-semibold text-white animate-in fade-in slide-in-from-bottom-2 duration-500"
            onClick={() => dispatch({ type: 'use' })}
          >
            Use widget
          </motion.button>
        )}

        {expanded && used && <HowToBlock />}
      </div>

      {/* Grabber: drag down to expand, up to collapse */}
      <div
        className={cn('flex h-7 shrink-0 cursor-grab touch-none items-center justify-center', expanded && 'mb-[var(--safe-bottom)]')}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        aria-label={expanded ? 'Collapse' : 'Expand'} role="button"
      >
        <div className="h-[5px] w-9 rounded-full bg-muted-foreground/30" />
      </div>
    </section>
  )
}
