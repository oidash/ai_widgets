import { Check, ChevronLeft, Maximize2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useApp } from '@/app/store'
import { WIDGET_SIZE } from '@/components/widget/WidgetView'
import { WidgetStage } from '@/components/widget/WidgetStage'
import { ProgressiveBlur } from '@/components/ProgressiveBlur'
import { HowToBlock } from './HowToBlock'
import { cn } from '@/lib/utils'

/** Height of the widget area at the top; the thread scrolls up under its blur */
export const PANEL_COLLAPSED = 256
/** Generate flow: the big floating card sits below the header row, so the area is taller */
export const PANEL_EMPTY = 286
/** …and once the widget is on that card, "Use widget" sits under it (gap 12 + 36 button) */
export const PANEL_FLOAT_READY = PANEL_EMPTY + 48
/** The blur (and the soft fade) run this far past the area: well below "Use widget" (Daria) */
const BLUR_TAIL = 150
export const panelHeight = (ready: boolean, floating: boolean) =>
  floating ? (ready ? PANEL_FLOAT_READY : PANEL_EMPTY) : PANEL_COLLAPSED

/** Every chat puts the widget on the big floating card (Daria, 2026-12-07): Generate, the quote and any other
 *  picked widget. Square widgets sit at the card's full height, centred. The compact top is kept for reference. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const isFloating = (_mode: 'create' | 'edit', _size: string) => true

/** Widget fits these boxes; expanded = scale up only */
const fit = (size: keyof typeof WIDGET_SIZE, maxW: number, maxH: number, maxScale: number) =>
  Math.min(maxScale, maxW / WIDGET_SIZE[size].w, maxH / WIDGET_SIZE[size].h)

const HERO = { type: 'spring', stiffness: 320, damping: 32 } as const

/** Round "Liquid Glass" icon button: translucent white, blurred backdrop, bright rim */
export function GlassButton({ label, onClick, children, className }: {
  label: string; onClick: () => void; children: React.ReactNode; className?: string
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      onPointerDown={(e) => e.preventDefault()}
      className={cn(
        'grid size-10 place-items-center rounded-full bg-white/45 text-foreground backdrop-blur-xl backdrop-saturate-150',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_0_0_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(0,0,0,0.10)]',
        'transition-transform active:scale-90',
        className,
      )}
    >
      {children}
    </button>
  )
}

/**
 * Top of the chat screen. No sheet: the widget floats over the Home-style progressive blur and the thread
 * scrolls up under it. Header: Back left, glass Expand right. Under the widget a small white "Use widget";
 * Expand, the widget or that button open the full-screen preview (the small button morphs into the big one):
 * widget centred, "Use widget" under it, on translucent white with the blur behind. "Use widget" adds the
 * how-to block. Tapping the backdrop or the collapse button returns to the chat.
 */
export function WidgetPanel() {
  const { state, dispatch } = useApp()
  const { expanded, used, draft, busy, ready } = state
  // Generate flow keeps the big floating card for good; a picked widget (edit) uses the compact top
  const floating = isFloating(state.chatMode, draft.size)
  const h = panelHeight(ready, floating)
  const setExpanded = (v: boolean) => {
    ;(document.activeElement as HTMLElement | null)?.blur() // close the keyboard
    dispatch({ type: 'setExpanded', expanded: v })
  }

  const small = fit(draft.size, 262, 124, 1)
  const big = fit(draft.size, 350, 400, 1.7)

  return (
    <>
      {/* Collapsed: blur band + back + widget + glass Expand */}
      <section className="pointer-events-none absolute inset-x-0 top-0 z-20 animate-in fade-in duration-500" style={{ height: h }}>
        <ProgressiveBlur side="top" height={h + BLUR_TAIL} />
        <div aria-hidden className="absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-muted via-muted/60 to-transparent" style={{ height: h + 40 }} />

        <nav className="pointer-events-none absolute inset-x-0 top-safe-top z-30 flex h-11 items-center justify-between px-4">
          <button
            aria-label="Back"
            onClick={() => dispatch({ type: 'goHome' })}
            className="pointer-events-auto grid size-10 place-items-center rounded-full bg-white text-foreground shadow-[0_4px_14px_rgba(0,0,0,0.10),0_0_0_1px_rgba(0,0,0,0.03)] transition-transform active:scale-90"
          >
            <ChevronLeft className="size-[22px] -translate-x-px" strokeWidth={2.2} />
          </button>
          {!expanded && ready && (
            <GlassButton label="Expand" onClick={() => setExpanded(true)} className="pointer-events-auto animate-in fade-in zoom-in-75 duration-300">
              <Maximize2 className="size-[18px]" strokeWidth={2} />
            </GlassButton>
          )}
        </nav>

        <div className="absolute inset-x-0 z-30 flex justify-center" style={{ top: floating ? 'calc(var(--safe-top) + 52px)' : 'calc(var(--safe-top) + 4px)' }}>
          <div className="pointer-events-auto flex flex-col items-center gap-3">
            {!expanded && (
              <motion.div layoutId="widget-hero" transition={HERO}>
                <WidgetStage spec={draft} scale={small} busy={busy} empty={!ready} floating={floating} onClick={ready ? () => setExpanded(true) : undefined} />
              </motion.div>
            )}
            {/* Small white "Use widget": the same button grows into the big black one in the preview */}
            {!expanded && ready && (
              <motion.button
                layoutId="use-widget"
                transition={HERO}
                onClick={() => { ;(document.activeElement as HTMLElement | null)?.blur(); dispatch({ type: 'use' }) }}
                whileTap={{ scale: 0.95 }}
                style={{ borderRadius: 999, backgroundColor: '#ffffff', color: '#171717' }}
                className="flex h-9 items-center px-4 text-[15px] font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.10),0_0_0_1px_rgba(0,0,0,0.03)]"
              >
                <motion.span layout="position">Use widget</motion.span>
              </motion.button>
            )}
          </div>
        </div>
      </section>

      {/* Expanded: full-screen preview */}
      <AnimatePresence>
        {expanded && (
          <motion.section
            key="preview"
            className="absolute inset-0 z-50 bg-white/70 backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={() => setExpanded(false)}
          >
            {/* No icon in the corner (Daria): tapping the backdrop returns to the chat.
                Once saved, a Back button takes the user home (Daria) */}
            <AnimatePresence>
              {used && (
                <motion.nav
                  key="saved-back"
                  className="absolute inset-x-0 top-safe-top z-10 flex h-11 items-center px-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, delay: 0.15 }}
                >
                  <button
                    aria-label="Back to home"
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'goHome' }) }}
                    className="grid size-10 place-items-center rounded-full bg-white text-foreground shadow-[0_4px_14px_rgba(0,0,0,0.10),0_0_0_1px_rgba(0,0,0,0.03)] transition-transform active:scale-90"
                  >
                    <ChevronLeft className="size-[22px] -translate-x-px" strokeWidth={2.2} />
                  </button>
                </motion.nav>
              )}
            </AnimatePresence>
            <div className="no-scrollbar flex h-full flex-col items-center justify-center gap-6 overflow-y-auto px-5 py-[calc(var(--safe-top)+48px)]">
              <motion.div layoutId="widget-hero" transition={HERO} onClick={(e) => e.stopPropagation()}>
                <WidgetStage spec={draft} scale={big} busy={busy} />
              </motion.div>
              <motion.button
                layoutId="use-widget"
                transition={HERO}
                onClick={(e) => { e.stopPropagation(); if (!used) dispatch({ type: 'use' }) }}
                whileTap={used ? undefined : { scale: 0.97 }}
                style={{ borderRadius: 999 }}
                initial={false}
                animate={used
                  ? { backgroundColor: '#ffffff', color: '#171717', boxShadow: '0 6px 20px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.04)' }
                  : { backgroundColor: '#171717', color: '#ffffff', boxShadow: '0 6px 20px rgba(0,0,0,0), 0 0 0 1px rgba(0,0,0,0)' }}
                className="flex h-16 w-full shrink-0 items-center justify-center text-[18px] font-semibold"
              >
                {/* Done state: check + "Widget added" */}
                <AnimatePresence mode="popLayout" initial={false}>
                  {used ? (
                    <motion.span key="added" layout="position" className="flex items-center gap-2"
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.05 }}
                        className="grid place-items-center">
                        <Check className="size-[22px]" strokeWidth={2.6} />
                      </motion.span>
                      Saved to your widgets
                    </motion.span>
                  ) : (
                    <motion.span key="use" layout="position" exit={{ opacity: 0, scale: 0.9 }}>Use widget</motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              {used && <div className="w-full" onClick={(e) => e.stopPropagation()}><HowToBlock /></div>}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
