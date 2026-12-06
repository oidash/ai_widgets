import { Sparkles } from 'lucide-react'
import { useApp } from '@/app/store'
import { examples, featured } from '@/data/templates'
import { WidgetView } from '@/components/widget/WidgetView'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Screen 1. Title + subtitle → carousel of featured widgets (one preselected)
 * → "или" → grid of other examples. One sticky CTA "Generate widget" at the bottom.
 * CTA opens the chat with the selected widget; a grid card opens the chat with that card.
 */
export function HomeScreen() {
  const { state, dispatch } = useApp()
  const selected = featured.find((w) => w.id === state.selectedId) ?? featured[0]

  return (
    <div className="absolute inset-0 flex flex-col pt-safe-top">
      <div className="no-scrollbar flex-1 overflow-y-auto pb-32">
        <header className="px-5 pt-4 pb-5">
          <h1 className="text-[34px] leading-tight font-bold tracking-tight">AI виджеты</h1>
          <p className="mt-1 text-[17px] text-muted-foreground">Опишите словами, мы соберём виджет</p>
        </header>

        {/* Featured carousel, snap per card */}
        <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pt-1 pb-4">
          {featured.map((w) => (
            <button
              key={w.id}
              onClick={() => dispatch({ type: 'select', id: w.id })}
              className={cn(
                'shrink-0 snap-start rounded-[26px] p-1 ring-2 ring-transparent transition',
                w.id === selected.id && 'ring-foreground',
              )}
              aria-pressed={w.id === selected.id}
            >
              <WidgetView spec={w} />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 px-5 py-4 text-sm text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          или выберите пример
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Other examples grid (placeholders) */}
        <div className="grid grid-cols-2 gap-4 px-5">
          {examples.map((w) => (
            <button
              key={w.id}
              onClick={() => dispatch({ type: 'openChat', widget: w })}
              className="flex aspect-square flex-col justify-end rounded-[22px] p-4 text-left text-[15px] font-semibold text-white shadow-sm active:opacity-90"
              style={{ background: w.background }}
            >
              {w.title}
            </button>
          ))}
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/90 to-transparent px-5 pt-8 pb-[calc(var(--safe-bottom)+8px)]">
        <Button size="lg" className="h-[52px] w-full rounded-2xl text-[17px]" onClick={() => dispatch({ type: 'openChat', widget: selected })}>
          <Sparkles className="size-5" />
          Generate widget
        </Button>
      </div>
    </div>
  )
}
