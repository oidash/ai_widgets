import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Shown under the big widget after "Use widget".
 * iOS can't add widgets programmatically, so we explain 3 steps.
 */
const steps = [
  'Touch and hold your Home Screen',
  'Tap Edit, then Add Widget',
  'Search “AI Widgets” and add it',
  'Have more than one? Touch and hold it, then Edit Widget to pick this one',
]

export function HowToBlock() {
  return (
    <Card className="w-full shrink-0 gap-4 rounded-3xl border-0 bg-muted py-5 shadow-none animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="px-5">
        <CardTitle className="font-display text-[20px]">Add it to your Home Screen</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-5">
        {steps.map((t, i) => (
          <div key={t} className="flex items-center gap-3 text-[16px] leading-snug">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-background text-sm font-semibold">{i + 1}</span>
            {t}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
