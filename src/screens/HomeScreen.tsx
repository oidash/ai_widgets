import { Sparkles } from 'lucide-react'
import { useApp } from '@/app/store'
import { examples, featured } from '@/data/templates'
import { Carousel3D } from '@/components/Carousel3D'
import { WigglingCarousel } from '@/components/WigglingCarousel'
import { motion } from 'motion/react'
import { MORPH, PROMPT_LAYOUT_ID } from '@/screens/chat/ChatInput'
import { CarouselDots } from '@/components/ui/carousel-dots'
import { ProgressiveBlur } from '@/components/ProgressiveBlur'
import { WiggleTile } from '@/components/wigggle/WiggleTile'

/**
 * Screen 1. Everything centred: title + subtitle → 3D carousel of 5 cards (front = selected)
 * → pagination dots → CTA "Generate widget". The gallery grid sits below and peeks out from under the white
 * blur at the bottom; scrolling up reveals it. Cards and grid are wigggle-ui widgets in random order.
 */
/**
 * Which carousel the home screen shows. 'wiggle' = Watermelon wiggling cards (current, Daria 2026-12-06);
 * '3d' = the previous curved 3D strip (Carousel3D). Switch back by changing this one value.
 */
const CAROUSEL: 'wiggle' | '3d' = 'wiggle'

export function HomeScreen() {
  const { state, dispatch } = useApp()
  const index = Math.max(0, featured.findIndex((w) => w.id === state.selectedId))
  const selected = featured[index]

  return (
    // Black smudges fix: the root is a "backdrop root" (filter: opacity(1)) that bleeds 40px past the
    // screen on every side with a white background, so the blur edges sample white, never the dark bezel.
    <div className="absolute -inset-10 bg-background p-10" style={{ filter: 'opacity(1)' }}>
    <div className="relative h-full">
      <div className="no-scrollbar h-full overflow-y-auto pt-safe-top text-center">
        {/* First view (fixed layout tuned by Daria): title 171px from screen top, cards 317px, 'or' line 585px + CTA 615px fixed, gallery heading ~760px */}
        <div className="flex h-[690px] flex-col items-center gap-[2px] pt-[117px]">
          <header className="mb-[29px] px-6">
            <h1 className="font-display text-[34px] leading-tight font-semibold tracking-tight">Make a widget that’s fully yours</h1>
          </header>

          {CAROUSEL === 'wiggle' ? (
            <WigglingCarousel
              items={featured}
              index={index}
              onChange={(i) => dispatch({ type: 'select', id: featured[i].id })}
              renderItem={(w) => <WiggleTile id={w.wiggleId!} size={170} />}
            />
          ) : (
            <Carousel3D
              items={featured}
              index={index}
              onChange={(i) => dispatch({ type: 'select', id: featured[i].id })}
              renderItem={(w) => <WiggleTile id={w.wiggleId!} size={170} />}
            />
          )}

          <CarouselDots
            count={featured.length}
            index={index}
            onSelect={(i) => dispatch({ type: 'select', id: featured[i].id })}
          />

          <div className="flex w-full flex-col items-center gap-4 px-5 pt-[50px]">
            <span className="text-[13px] font-medium text-muted-foreground">or describe your own</span>
            {/* Morphs into the chat input on the next screen (shared layoutId, see ChatInput) */}
            <motion.button
              layoutId={PROMPT_LAYOUT_ID}
              transition={MORPH}
              style={{ borderRadius: 999, backgroundColor: '#171717' }}
              whileTap={{ scale: 0.97 }}
              className="flex h-16 w-full items-center justify-center gap-2 text-[18px] font-semibold text-white"
              onClick={() => dispatch({ type: 'openChat', widget: selected })}
            >
              <Sparkles className="size-5" />
              Generate widget
            </motion.button>
          </div>
        </div>

        {/* Gallery grid, peeks out under the blur */}
        <section className="px-5 pt-4 pb-40">
          <h2 className="font-display pb-5 text-[24px] leading-tight font-semibold tracking-tight">Ready-made widgets</h2>
          <div className="grid grid-cols-2 gap-4">
            {examples.map((w) => (
              <button
                key={w.id}
                onClick={() => dispatch({ type: 'openChat', widget: w })}
                className="flex aspect-square items-center justify-center transition-transform active:scale-[0.97]"
              >
                <WiggleTile id={w.wiggleId!} size={167} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Progressive blur edges at the top and bottom of the scroll */}
      <ProgressiveBlur side="top" height={110} bleed={40} />
      <ProgressiveBlur side="bottom" height={150} bleed={40} />
    </div>
    </div>
  )
}
