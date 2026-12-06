import { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Suggestion, Suggestions } from '@/components/ai-elements/suggestion'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'

/** AI Elements Suggestions row + shadcn InputGroup. Enter sends, Shift+Enter = new line. */
export function ChatInput({ suggestions, disabled, onSend }: {
  suggestions: string[]
  disabled?: boolean
  onSend: (text: string) => void
}) {
  const [text, setText] = useState('')
  const submit = (t: string) => {
    if (!t.trim() || disabled) return
    onSend(t)
    setText('')
  }

  return (
    <div className="flex flex-col gap-2 bg-muted pt-2 pb-[calc(var(--safe-bottom)+4px)]">
      <Suggestions className="px-4">
        {suggestions.map((s) => (
          <Suggestion key={s} suggestion={s} onClick={submit} disabled={disabled} className="bg-background" />
        ))}
      </Suggestions>
      <form className="px-4" onSubmit={(e) => { e.preventDefault(); submit(text) }}>
        <InputGroup className="rounded-3xl bg-background">
          <InputGroupTextarea
            rows={1}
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
      </form>
    </div>
  )
}
