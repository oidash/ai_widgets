import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUp, ImagePlus, Mic, Sparkles } from 'lucide-react'
import { Suggestion, Suggestions } from '@/components/ai-elements/suggestion'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

/** Shared by Home CTA and chat input so Motion morphs one into the other */
export const PROMPT_LAYOUT_ID = 'prompt-shell'
export const MORPH = { type: 'spring', stiffness: 170, damping: 26 } as const

/** What the drawn iOS keyboard needs to type into the field */
export interface ChatInputHandle {
  type: (s: string) => void
  backspace: () => void
  submit: () => void
}

/**
 * AI Elements Suggestions row + shadcn InputGroup: text on top, tools row below (photo left, mic and send right).
 * inputMode="none": the phone's own keyboard stays hidden, the drawn iOS keyboard (IOSKeyboard) types instead;
 * a hardware keyboard still works. Enter sends, Shift+Enter = new line.
 * The field sits in a shell that shares its layoutId with the Home "Generate widget" button,
 * so the button flies down into it; a black overlay with the button label fades out on arrival.
 */
export const ChatInput = forwardRef<ChatInputHandle, {
  suggestions: string[]
  disabled?: boolean
  onSend: (text: string) => void
  onFocusChange: (focused: boolean) => void
  onTextChange?: (text: string) => void
  placeholder: string
  /** Photo button: starts the "add a photo" step (system photo-access alert) */
  onPhoto?: () => void
}>(function ChatInput({ suggestions, disabled, onSend, onFocusChange, onTextChange, placeholder, onPhoto }, ref) {
  const [text, setTextState] = useState('')
  const area = useRef<HTMLTextAreaElement>(null)
  const setText = (t: string) => { setTextState(t); onTextChange?.(t) }

  const submit = (t: string) => {
    if (!t.trim() || disabled) return
    onSend(t.trim())
    setText('')
    area.current?.blur() // sending closes the keyboard, so the answer and the widget are in view
  }

  useImperativeHandle(ref, () => ({
    type: (s) => {
      const el = area.current
      const a = el?.selectionStart ?? text.length
      const b = el?.selectionEnd ?? text.length
      setText(text.slice(0, a) + s + text.slice(b))
      requestAnimationFrame(() => el?.setSelectionRange(a + s.length, a + s.length))
    },
    backspace: () => {
      const el = area.current
      const a = el?.selectionStart ?? text.length
      const b = el?.selectionEnd ?? text.length
      const from = a === b ? Math.max(0, a - 1) : a
      setText(text.slice(0, from) + text.slice(b))
      requestAnimationFrame(() => el?.setSelectionRange(from, from))
    },
    submit: () => submit(text),
  }))

  const canSend = !!text.trim() && !disabled

  return (
    <div className="flex flex-col gap-2 pt-2">
      <Suggestions className="px-4 animate-in fade-in slide-in-from-bottom-2 delay-200 duration-500 fill-mode-both">
        {suggestions.map((s) => (
          <Suggestion key={s} suggestion={s} onClick={submit} disabled={disabled} className="bg-background" />
        ))}
      </Suggestions>
      <div className="px-4">
        <motion.div layoutId={PROMPT_LAYOUT_ID} transition={MORPH} style={{ borderRadius: 24 }} className="relative">
          <InputGroup className="rounded-[26px] border-black/[0.06] bg-background shadow-[0_4px_20px_rgba(0,0,0,0.06)] has-[[data-slot=input-group-control]:focus-visible]:border-black/10 has-[[data-slot=input-group-control]:focus-visible]:ring-0">
            <InputGroupTextarea
              ref={area}
              rows={1}
              value={text}
              inputMode="none"
              enterKeyHint="send"
              placeholder={placeholder}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => onFocusChange(true)}
              onBlur={() => onFocusChange(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(text) }
              }}
              className="max-h-32 min-h-0 px-4 pt-3 pb-1 text-[16px] leading-[22px] md:text-[16px]"
            />
            {/* Tools row under the text: add on the left, voice + send on the right */}
            <InputGroupAddon align="block-end" className="justify-between px-2.5 pt-0 pb-2.5">
              <InputGroupButton
                size="icon-sm"
                variant="ghost"
                aria-label="Add photo"
                disabled={disabled}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => { area.current?.blur(); onPhoto?.() }}
                className="size-8 rounded-full text-foreground/70 hover:bg-muted"
              >
                <ImagePlus className="size-[19px]" strokeWidth={2} />
              </InputGroupButton>
              <div className="flex items-center gap-1">
                <InputGroupButton
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Voice input"
                  onPointerDown={(e) => e.preventDefault()}
                  className="size-8 rounded-full text-foreground/70 hover:bg-muted"
                >
                  <Mic className="size-[19px]" strokeWidth={2} />
                </InputGroupButton>
                <InputGroupButton
                  size="icon-sm"
                  variant="default"
                  aria-label="Send"
                  disabled={!canSend}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => submit(text)}
                  className={cn('size-8 rounded-full transition-opacity', !canSend && 'opacity-25')}
                >
                  <ArrowUp className="size-[18px]" strokeWidth={2.4} />
                </InputGroupButton>
              </div>
            </InputGroupAddon>
          </InputGroup>
          {/* The button's look fades away once it has landed */}
          <motion.div
            aria-hidden
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.35, delay: 0.25, ease: 'easeOut' }}
            style={{ borderRadius: 24 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center gap-2 bg-[#171717] text-[18px] font-semibold text-white"
          >
            <Sparkles className="size-5" />
            Generate widget
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
})
