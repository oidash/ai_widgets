import { useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronUp, Maximize2 } from 'lucide-react'
import { useApp } from '@/app/store'
import { WidgetView, WIDGET_SIZE } from '@/components/widget/WidgetView'
import { Button } from '@/components/ui/button'
import { HowToBlock } from './HowToBlock'
import { cn } from '@/lib/utils'

/** Panel height when collapsed; the chat starts below it. */
export const PANEL_COLLAPSED = 380
const DRAG_THRESHOLD = 60

/** Widget fits these boxes; expanded = scale up only */
const fit = (size: keyof typeof WIDGET_SIZE, maxW: number, maxH: number, maxScale: number) =>
  Math.min(maxScale, maxW / WIDGET_SIZE[size].w, maxH / WIDGET_SIZE[size].h)

/**
 * Top panel of the chat screen, behaves like a sheet pulled from the top.
 * Collapsed: widget + "Развернуть". Expanded (tap button, tap widget or drag the grabber down):
 * panel fills the screen, widget scales up, "Использовать" appears. "Использовать" reveals the
 * how-to block below. Drag the grabber up or tap the chevron to collapse.
 */
export function WidgetPanel() {
  const { state, dispatch } = useApp()
  const { expanded, used, draft, busy } = state
  const [dragY, setDragY] = useState(0)
  const start = useRef<number | null>(null)

  const setExpanded = (v: boolean) => dispatch({ type: 'setExpanded', expanded: v })
  const scale = expanded ? fit(draft.size, 350, 400, 1.7) : fit(draft.size, 280, 150, 1)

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
      <nav className="flex h-11 shrink-0 items-center px-2 pt-safe-top box-content">
        <Button variant="ghost" className="text-[17px]" onClick={() => dispatch({ type: 'goHome' })}>
          <ChevronLeft className="size-5" /> Назад
        </Button>
      </nav>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto px-5 pt-3">
        <WidgetView spec={draft} scale={scale} busy={busy} onClick={() => !expanded && setExpanded(true)} />

        {expanded ? (
          <Button size="lg" className="h-[52px] w-full shrink-0 rounded-2xl text-[17px]" onClick={() => dispatch({ type: 'use' })}>
            Использовать
          </Button>
        ) : (
          <Button variant="secondary" size="sm" className="rounded-full" onClick={() => setExpanded(true)}>
            <Maximize2 /> Развернуть
          </Button>
        )}

        {expanded && used && <HowToBlock />}
      </div>

      {/* Grabber: drag down to expand, up to collapse */}
      <div
        className={cn('flex h-7 shrink-0 cursor-grab touch-none items-center justify-center', expanded && 'mb-[var(--safe-bottom)]')}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        aria-label={expanded ? 'Свернуть' : 'Развернуть'} role="button"
      >
        {expanded ? <ChevronUp className="size-5 text-muted-foreground" /> : <div className="h-[5px] w-9 rounded-full bg-muted-foreground/30" />}
      </div>
    </section>
  )
}
