import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { Suggestion, Suggestions } from '@/components/ai-elements/suggestion'
import { ChatComposer } from '@/components/goodui/chat-composer'

/** Shared by Home CTA and chat input so Motion morphs one into the other */
export const PROMPT_LAYOUT_ID = 'prompt-shell'
export const MORPH = { type: 'spring', stiffness: 170, damping: 26 } as const

/**
 * AI Elements Suggestions row + goodui ChatComposer (https://goodui.dev/components/ai/chat-composer, MIT).
 * Enter sends, Shift+Enter = new line, focus lights the composer's halo.
 * The composer sits in a shell that shares its layoutId with the Home "Generate widget" button,
 * so the button flies down into it; a black overlay with the button label fades out on arrival.
 */
export function ChatInput({ suggestions, disabled, onSend }: {
  suggestions: string[]
  disabled?: boolean
  onSend: (text: string) => void
}) {
  const submit = (t: string) => {
    if (!t.trim() || disabled) return
    onSend(t)
  }

  return (
    <div className="flex flex-col gap-2 bg-muted pt-2 pb-[calc(var(--safe-bottom)+4px)]">
      <Suggestions className="px-4 animate-in fade-in slide-in-from-bottom-2 delay-200 duration-500 fill-mode-both">
        {suggestions.map((s) => (
          <Suggestion key={s} suggestion={s} onClick={submit} disabled={disabled} className="bg-background" />
        ))}
      </Suggestions>
      <div className="px-4">
        <motion.div layoutId={PROMPT_LAYOUT_ID} transition={MORPH} style={{ borderRadius: 16 }} className="relative">
          <ChatComposer
            placeholder="Что изменить?"
            autoFocus
            streaming={disabled}
            onStop={() => {}}
            onSubmit={(text) => submit(text)}
            className="bg-background"
          />
          {/* The button's look fades away once it has landed */}
          <motion.div
            aria-hidden
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.35, delay: 0.25, ease: 'easeOut' }}
            style={{ borderRadius: 16 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center gap-2 bg-[#171717] text-[18px] font-semibold text-white"
          >
            <Sparkles className="size-5" />
            Generate widget
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
