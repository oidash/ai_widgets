import { Sparkles } from 'lucide-react'
import { useApp } from '@/app/store'
import { examples, featured } from '@/data/templates'
import { Carousel3D } from '@/components/Carousel3D'
import { Button } from '@/components/ui/button'
import { CarouselDots } from '@/components/ui/carousel-dots'
import { cn } from '@/lib/utils'

/**
 * Screen 1. Everything centred: title + subtitle → 3D carousel of 5 cards (front = selected)
 * → pagination dots → CTA "Generate widget". The gallery grid sits below and peeks out from under the white
 * blur at the bottom; scrolling up reveals it. Cards are placeholders, widgets come later.
 */
export function HomeScreen() {
  const { state, dispatch } = useApp()
  const index = Math.max(0, featured.findIndex((w) => w.id === state.selectedId))
  const selected = featured[index]

  return (
    <div className="absolute inset-0">
      <div className="no-scrollbar h-full overflow-y-auto pt-safe-top text-center">
        {/* First view (fixed layout tuned by Daria): title at 211px from screen top, cards at 357px, gallery starts ~710px where the bottom blur begins */}
        <div className="flex h-[640px] flex-col items-center gap-[2px] pt-[157px]">
          <header className="mb-[-4.5px] px-6">
            <h1 className="font-display text-[34px] leading-tight font-bold tracking-tight">Make a widget that’s fully yours</h1>
            <p className="mt-2 text-[17px] text-muted-foreground">Pick an idea or describe your own</p>
          </header>

          <Carousel3D
            items={featured}
            index={index}
            onChange={(i) => dispatch({ type: 'select', id: featured[i].id })}
            renderItem={(w) => (
              <div
                className={cn(
                  'flex size-full flex-col items-center justify-center rounded-[28px] text-[15px] font-semibold text-white shadow-[0_18px_30px_-14px_rgba(0,0,0,0.35)]',
                  'transition-[box-shadow] duration-500',
        
                )}
                style={{ background: w.background }}
              >
                {w.title}
              </div>
            )}
          />

          <CarouselDots
            count={featured.length}
            index={index}
            onSelect={(i) => dispatch({ type: 'select', id: featured[i].id })}
          />

          <div className="flex w-full flex-col items-center gap-2.5 px-5 pt-4">
            <span className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">or</span>
            <Button size="lg" className="h-16 w-full rounded-full text-[18px]" onClick={() => dispatch({ type: 'openChat', widget: selected })}>
              <Sparkles className="size-5" />
              Generate widget
            </Button>
          </div>
        </div>

        {/* Gallery grid, peeks out under the blur */}
        <section className="px-5 pt-4 pb-40">
          <h2 className="pb-4 text-[15px] font-medium text-muted-foreground">Готовые виджеты</h2>
          <div className="grid grid-cols-2 gap-4">
            {examples.map((w) => (
              <button
                key={w.id}
                onClick={() => dispatch({ type: 'openChat', widget: w })}
                className="flex aspect-square items-center justify-center rounded-[22px] p-4 text-center text-[15px] font-semibold text-white shadow-sm active:opacity-90"
                style={{ background: w.background }}
              >
                {w.title}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Top blur so scrolled content doesn't clash with the status bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[var(--safe-top)] bg-background/80 backdrop-blur-md" />

      {/* White blur over the bottom of the scroll; the gallery peeks out under it */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px] bg-gradient-to-t from-background via-background/85 to-background/0 backdrop-blur-md [mask-image:linear-gradient(to_top,black_55%,transparent)]" />
    </div>
  )
}
