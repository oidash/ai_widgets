import { IconSparkle2Filled } from '@tabler/icons-react'
import { BotAvatar } from 'bot-avatars'
import { useApp } from '@/app/store'
import { examples, featured } from '@/data/templates'
import { Carousel3D } from '@/components/Carousel3D'
import { WigglingCarousel } from '@/components/WigglingCarousel'
import { motion } from 'motion/react'
import { MORPH, PROMPT_LAYOUT_ID } from '@/screens/chat/ChatInput'
import { CarouselDots } from '@/components/ui/carousel-dots'
import { ProgressiveBlur } from '@/components/ProgressiveBlur'
import { CustomTile } from '@/components/custom/CustomTile'
import { CUSTOM_DIMS } from '@/components/custom/widgets'
import { Fade, RiseText, RISE_DURATION, riseEnd } from '@/components/Rise'
import { Masonry } from '@/components/ui/masonry'
import { useEffect, useState } from 'react'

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

/** Gallery: screen 390 − 2×20 padding; 2 columns with 16px gap */
/** Carousel cards (Daria 2026-12-06): squares 1.5× (170 → 255pt); horizontal ones can't grow 1.5× on a 390pt
 *  screen, so they take the widest that fits (364pt, same as before) */
const CARD = { S: 255, M: 364 } as const

const GALLERY_W = 350
const GALLERY_GAP = 16

const TITLE = 'Make a widget that’s fully yours'
/**
 * Entrance (Daria 2026-12-06): only the title rises letter by letter (Animata). Everything else is a plain
 * fade-in that starts after the title has landed, in order: widgets (carousel + dots) → CTA → gallery.
 */
const TITLE_DONE = riseEnd(TITLE) + RISE_DURATION
/** Steps overlap on the timeline: widgets start while the last letters are still landing, then 0.15s apart */
const ENTER = { widgets: TITLE_DONE - 0.35, cta: TITLE_DONE - 0.2, gallery: TITLE_DONE - 0.05 }
let visited = false

export function HomeScreen() {
  const { state, dispatch } = useApp()
  const [firstVisit] = useState(() => !visited)
  useEffect(() => { visited = true }, [])
  const index = Math.max(0, featured.findIndex((w) => w.id === state.selectedId))
  const selected = featured[index]

  return (
    // Black smudges fix: the root is a "backdrop root" (filter: opacity(1)) that bleeds 40px past the
    // screen on every side with a white background, so the blur edges sample white, never the dark bezel.
    <div className="absolute -inset-10 bg-background p-10" style={{ filter: 'opacity(1)' }}>
    <div className="relative h-full">
      <div className="no-scrollbar h-full overflow-x-hidden overflow-y-auto overscroll-x-none pt-safe-top text-center">
        {/* First view (fixed layout tuned by Daria): title 171px from screen top, cards 317px, 'or' line 585px + CTA 615px fixed, gallery heading ~760px */}
        <div className="flex h-[746px] flex-col items-center gap-[2px] pt-[117px]">
          <header className="relative px-6">
            {/* Animated bot (libraries.dev bots, blue clover, medium 64px) above the title; absolutely placed so the
                title and everything below keep their position */}
            <Fade delay={0} className="absolute bottom-full left-1/2 mb-[10px] -translate-x-1/2">
              <BotAvatar type="clover" size={64} />
            </Fade>
            <h1 className="font-display text-[34px] leading-tight font-semibold tracking-tight"><RiseText text={TITLE} /></h1>
          </header>

          <Fade delay={ENTER.widgets}>
            {CAROUSEL === 'wiggle' ? (
              <WigglingCarousel
                items={featured}
                index={index}
                onChange={(i) => dispatch({ type: 'select', id: featured[i].id })}
                onOpen={(i) => dispatch({ type: 'openChat', mode: 'edit', widget: featured[i] })}
                cardWidth={CARD.S}
                cardHeight={CARD.S}
                widthOf={(w) => (w.size === 'S' ? CARD.S : CARD.M)}
                renderItem={(w) => <CustomTile id={w.customId!} fit={{ w: CARD.M, h: CARD.S }} />}
              />
            ) : (
              <Carousel3D
                items={featured}
                index={index}
                onChange={(i) => dispatch({ type: 'select', id: featured[i].id })}
                renderItem={(w) => <CustomTile id={w.customId!} fit={{ w: 170, h: 170 }} />}
              />
            )}
          </Fade>

          <Fade delay={ENTER.widgets}>
            <CarouselDots
              count={featured.length}
              index={index}
              onSelect={(i) => dispatch({ type: 'select', id: featured[i].id })}
            />
          </Fade>

          <div className="flex w-full flex-col items-center gap-4 px-5 pt-[50px]">
            <Fade delay={ENTER.cta} className="text-[13px] font-medium text-muted-foreground">or describe your own</Fade>
            {/* No fade when coming back from chat: the button is morphing back from the input then */}
            <Fade delay={ENTER.cta} skip={!firstVisit} className="w-full">
              {/* Morphs into the chat input on the next screen (shared layoutId, see ChatInput) */}
              <motion.button
                layoutId={PROMPT_LAYOUT_ID}
                transition={MORPH}
                style={{ borderRadius: 999, backgroundColor: '#171717' }}
                whileTap={{ scale: 0.97 }}
                className="flex h-16 w-full items-center justify-center gap-2 text-[18px] font-semibold text-white"
                onClick={() => dispatch({ type: 'openChat', mode: 'create', widget: selected })}
              >
                <IconSparkle2Filled className="size-5" />
                Generate widget
              </motion.button>
            </Fade>
          </div>
        </div>

        {/* Gallery grid, peeks out under the blur */}
        <Fade delay={ENTER.gallery}>
        <section className="px-5 pt-4 pb-40">
          <h2 className="font-display pb-5 text-[24px] leading-tight font-semibold tracking-tight">Ready-made widgets</h2>
          {/* Masonry (2 columns): small widgets take one column, wide and large ones span both */}
            <Masonry
              width={GALLERY_W}
              gap={GALLERY_GAP}
              items={examples.map((w) => {
                const wide = w.size !== 'S'
                const colW = (GALLERY_W - GALLERY_GAP) / 2
                const height = w.size === 'S' ? colW : (GALLERY_W * CUSTOM_DIMS.M.h) / CUSTOM_DIMS.M.w
                return {
                  key: w.id,
                  span: wide ? 'all' : 1,
                  height,
                  node: (
                    <button
                      onClick={() => dispatch({ type: 'openChat', mode: 'edit', widget: w })}
                      className="block transition-transform active:scale-[0.97]"
                    >
                      <CustomTile id={w.customId!} width={wide ? GALLERY_W : colW} />
                    </button>
                  ),
                }
              })}
            />
        </section>
        </Fade>
      </div>

      {/* Progressive blur edges at the top and bottom of the scroll */}
      <ProgressiveBlur side="top" height={110} bleed={40} />
      <ProgressiveBlur side="bottom" height={150} bleed={40} />
    </div>
    </div>
  )
}
