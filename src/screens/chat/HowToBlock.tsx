import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Shown under the big widget after "Использовать".
 * iOS can't add widgets programmatically, so we explain 3 steps.
 */
const steps = [
  'Нажмите и удерживайте пустое место на экране Домой',
  'Нажмите «Изменить» → «Добавить виджет»',
  'Найдите AI Widgets и выберите этот виджет',
]

export function HowToBlock() {
  return (
    <Card className="w-full shrink-0 gap-4 rounded-3xl border-0 bg-muted py-5 shadow-none animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="px-5">
        <CardTitle className="font-display text-[20px]">Как добавить на экран Домой</CardTitle>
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
