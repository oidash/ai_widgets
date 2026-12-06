import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { Suggestion, Suggestions } from '@/components/ai-elements/suggestion'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'

/** Shared by Home CTA and chat input so Motion morphs one into the other */
export const PROMPT_LAYOUT_ID = 'prompt-shell'
export const MORPH = { type: 'spring', stiffness: 170, damping: 26 } as const

/** AI Elements Suggestions row + shadcn InputGroup. Enter sends, Shift+Enter = new line. */
export function ChatInput({ suggestions, disabled, onSend }: {
  suggestions: string[]
  disabled?: boolean
  onSend: (text: string) => void
}) {
  const [text, setText] = useState('')
  // Starts black (like the Home button) and turns white right after mount: CSS transition,
  // because Motion skips `initial` on a shared-layout element
  const [morphed, setMorphed] = useState(false)
  useEffect(() => { const id = requestAnimationFrame(() => setMorphed(true)); return () => cancelAnimationFrame(id) }, [])
  const submit = (t: string) => {
    if (!t.trim() || disabled) return
    onSend(t)
    setText('')
  }

  return (
    <div className="flex flex-col gap-2 bg-muted pt-2 pb-[calc(var(--safe-bottom)+4px)]">
      <Suggestions className="px-4 animate-in fade-in slide-in-from-bottom-2 delay-200 duration-500 fill-mode-both">
        {suggestions.map((s) => (
          <Suggestion key={s} suggestion={s} onClick={submit} disabled={disabled} className="bg-background" />
        ))}
      </Suggestions>
      <form className="px-4" onSubmit={(e) => { e.preventDefault(); submit(text) }}>
        {/* Shared element: the Home "Generate widget" button morphs into this field (layoutId) */}
        <motion.div
          layoutId={PROMPT_LAYOUT_ID}
          transition={MORPH}
          style={{ borderRadius: 999, backgroundColor: morphed ? '#ffffff' : '#171717' }}
          className="relative overflow-hidden transition-[background-color] delay-100 duration-500 ease-in-out"
        >
        {/* The button's label fades out while the shell turns into a field */}
        <motion.div
          aria-hidden
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-[18px] font-semibold text-white"
        >
          <Sparkles className="size-5" />
          Generate widget
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.3 }}>
        <InputGroup className="rounded-full border-0 bg-transparent shadow-none">
          <InputGroupTextarea
            rows={1}
            autoFocus
            className="min-h-11 py-3 pl-4 text-[16px]"
            placeholder="Что изменить?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(text) } }}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" size="icon-sm" variant="default" className="rounded-full" disabled={!text.trim() || disabled} aria-label="Отправить">
              <ArrowUp />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        </motion.div>
        </motion.div>
      </form>
    </div>
  )
}
