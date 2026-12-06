import { BotAvatar, type BotAvatarType } from 'bot-avatars'

/**
 * Shown under the big widget after "Use widget". iOS can't add widgets programmatically, so we explain 3 steps.
 * Look: libraries.dev "Bots" list card (Daria's ref), inverted for the light theme: a white rounded card with a
 * hairline, a quiet small label on top, rows of a 3D bot avatar + title + muted subtitle.
 */
const steps: { bot: BotAvatarType; title: string; sub: string }[] = [
  { bot: 'star', title: 'Touch and hold your Home Screen', sub: 'Until the apps start to jiggle' },
  { bot: 'flower', title: 'Tap Edit, then Add Widget', sub: 'Top-left corner of the screen' },
  { bot: 'ghost', title: 'Find «AI Widgets»', sub: 'Pick your widget and tap Add' },
]

export function HowToBlock() {
  return (
    <section className="w-full shrink-0 rounded-[28px] border border-black/[0.06] bg-white px-5 pt-4 pb-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h3 className="mb-5 text-[15px] font-normal text-black/35">Add it to your Home Screen</h3>
      <ol className="flex flex-col gap-4">
        {steps.map((s) => (
          <li key={s.title} className="flex items-center gap-4">
            <div className="grid size-11 shrink-0 place-items-center">
              <BotAvatar type={s.bot} size={44} />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] leading-[20px] font-medium text-foreground">{s.title}</div>
              <div className="text-[15px] leading-[20px] text-black/45">{s.sub}</div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
