import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { BotAvatar } from 'bot-avatars'
import { cn } from '@/lib/utils'

/**
 * Chat turns, after Cuelark UI "Message" (https://ui.cuelark.com/components/message, MIT):
 * user turns sit in a compact bubble on the right, assistant turns read as plain text on the left with an avatar.
 * The thread is bottom-anchored, so a new turn rises in right above the input and older ones slide up.
 * Bot row after libraries.dev bots chat mock (MIT): blue "clover" BotAvatar (Daria 2026-12-07; was green flower), a shimmering "thinking" label
 * while working, then the reply streams in word by word.
 */
/** Bubble entrance = goodui Animated list (goodui.dev/components/lists/animated-list, MIT), mirrored because the thread
 *  grows from the bottom: a new bubble comes from 24px below, scaled 0.92 and blurred 4px, on a spring
 *  (380 / 32 / mass 0.9); the bubbles above glide up with the layout animation. */
const RISE = {
  initial: { opacity: 0, y: 24, scale: 0.92, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  transition: { type: 'spring', stiffness: 380, damping: 32, mass: 0.9 },
} as const

export function UserMessage({ children }: { children: ReactNode }) {
  return (
    <motion.div layout="position" {...RISE} style={{ originX: 1, originY: 1 }} className="flex w-full justify-end">
      <div className="max-w-[80%] rounded-[20px] rounded-br-[6px] bg-background px-4 py-2.5 text-[16px] leading-[22px] text-foreground shadow-[0_0_0_1px_rgba(0,0,0,0.04)]">
        {children}
      </div>
    </motion.div>
  )
}

/** `text` undefined = the bot is still working on it */
export function BotMessage({ text, live, thinkingLabel = 'Building your widget…' }: { text?: string; live: boolean; thinkingLabel?: string }) {
  const thinking = text === undefined
  return (
    <motion.div layout="position" {...RISE} style={{ originX: 0, originY: 1 }} className="flex w-full items-start gap-2.5">
      <div className="size-8 shrink-0">
        <BotAvatar type="clover" size={32} state={thinking ? 'working' : 'default'} paused={!live} />
      </div>
      <div className="min-h-8 min-w-0 flex-1 pt-[5px] text-[16px] leading-[22px]">
        {thinking ? <span className="t-shimmer" data-text={thinkingLabel}>{thinkingLabel}</span> : <StreamedText text={text} />}
      </div>
    </motion.div>
  )
}

/** Each word resolves through opacity + a small blur, one every 60ms (transitions.dev "Streaming text"). */
function StreamedText({ text }: { text: string }) {
  const words = text.split(' ')
  const [shown, setShown] = useState(0)
  const timer = useRef<number | null>(null)
  useEffect(() => {
    const next = (n: number) => {
      setShown(n)
      if (n < words.length) timer.current = window.setTimeout(() => next(n + 1), 60)
    }
    next(1)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [words.length])
  return (
    <p className="m-0 text-foreground/85">
      {words.map((w, i) => (
        <span key={i} className={cn('t-stream-w', i < shown && 'is-in')}>
          {w}{i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  )
}
