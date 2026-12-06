import { cn } from "@/lib/utils"

/**
 * Pagination dots for a carousel, in shadcn style (shadcn's own Carousel has no dots;
 * its docs build them from the carousel api the same way). Active dot stretches into a pill.
 */
function CarouselDots({ count, index, onSelect, className }: {
  count: number
  index: number
  onSelect?: (i: number) => void
  className?: string
}) {
  return (
    <div data-slot="carousel-dots" role="tablist" className={cn("flex items-center justify-center gap-1.5", className)}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={`Slide ${i + 1} of ${count}`}
          onClick={() => onSelect?.(i)}
          className={cn(
            "h-2 rounded-full transition-all duration-300 ease-ios",
            i === index ? "w-5 bg-primary" : "w-2 bg-primary/20 hover:bg-primary/40"
          )}
        />
      ))}
    </div>
  )
}

export { CarouselDots }
