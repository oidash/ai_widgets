import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { IconArrowUp, IconMicrophoneFilled, IconPaperclip, IconSparkle2Filled } from '@tabler/icons-react'
import { BorderBeam } from 'border-beam'
import { PromptSuggestion } from '@/components/prompt-kit/prompt-suggestion'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

/** Shared by Home CTA and chat input so Motion morphs one into the other */
export const PROMPT_LAYOUT_ID = 'prompt-shell'
export const MORPH = { type: 'spring', stiffness: 170, damping: 26 } as const

/** One edge for the input and the suggestion pills (Daria): thin hairline + small soft shadow */
export const SURFACE = 'border border-black/[0.08] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.04)]'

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
  /** Photo button (Tabler filled icons, Daria's pack: tabler.io/icons): starts the "add a photo" step (system photo-access alert) */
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
      {/* prompt-kit suggestions: pills that wrap (no sideways scroll); a tap puts the text into the field, Send sends it.
          The tapped pill leaves the row while its text sits in the field (Daria 2026-12-07); clearing the field brings it back */}
      <div className="flex flex-wrap gap-2 px-4 animate-in fade-in slide-in-from-bottom-2 delay-200 duration-500 fill-mode-both">
        {suggestions.filter((s) => s !== text.trim()).map((s) => (
          <PromptSuggestion
            key={s}
            disabled={disabled}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => setText(s)}
            className={cn(SURFACE, 'h-9 px-4 text-foreground hover:bg-background active:scale-[0.97]')}
          >
            {s}
          </PromptSuggestion>
        ))}
      </div>
      <div className="px-4">
        <motion.div layoutId={PROMPT_LAYOUT_ID} transition={MORPH} style={{ borderRadius: 24 }} className="relative">
          {/* Border beam (libraries.dev/beam, MIT): rainbow glow riding the field's edge, light theme */}
          <BorderBeam size="md" theme="light" colorVariant="colorful" borderRadius={26}>
          <InputGroup className={cn(SURFACE, 'rounded-[26px] has-[[data-slot=input-group-control]:focus-visible]:border-black/10 has-[[data-slot=input-group-control]:focus-visible]:ring-0')}>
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
                aria-label="Attach"
                disabled={disabled}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => { area.current?.blur(); onPhoto?.() }}
                className="size-8 rounded-full text-foreground/70 hover:bg-muted"
              >
                <IconPaperclip className="size-[21px]" stroke={2} />
              </InputGroupButton>
              <div className="flex items-center gap-1">
                <InputGroupButton
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Voice input"
                  onPointerDown={(e) => e.preventDefault()}
                  className="size-8 rounded-full text-foreground/70 hover:bg-muted"
                >
                  <IconMicrophoneFilled className="size-[20px]" />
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
                  <IconArrowUp className="size-[18px]" stroke={2.4} />
                </InputGroupButton>
              </div>
            </InputGroupAddon>
          </InputGroup>
          </BorderBeam>
          {/* The button's look fades away once it has landed */}
          <motion.div
            aria-hidden
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.35, delay: 0.25, ease: 'easeOut' }}
            style={{ borderRadius: 24 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center gap-2 bg-[#171717] text-[18px] font-semibold text-white"
          >
            <IconSparkle2Filled className="size-5" />
            Generate widget
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
})
