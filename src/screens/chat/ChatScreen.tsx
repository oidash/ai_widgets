import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useApp } from '@/app/store'
import { useChat } from '@/app/useChat'
import { Conversation, ConversationContent } from '@/components/ai-elements/conversation'
import { BotMessage, UserMessage } from '@/components/chat/Message'
import { IOSKeyboard, KEYBOARD_HEIGHT, KEYBOARD_SPRING } from '@/components/IOSKeyboard'
import { ProgressiveBlur } from '@/components/ProgressiveBlur'
import { WidgetPanel, PANEL_COLLAPSED } from './WidgetPanel'
import { ChatInput, type ChatInputHandle } from './ChatInput'
import { PermissionDrawer } from './PermissionDrawer'

/**
 * Screen 2. Widget panel on top (expands like a sheet), the thread below it anchored to the bottom,
 * so turns appear right above the input. Input dock (Suggestions + field) floats over the thread on a
 * progressive blur; tapping the field raises the drawn iOS keyboard and the dock rides up on top of it.
 * Tapping the thread dismisses the keyboard. Permission requests come up in a bottom drawer.
 */
export function ChatScreen() {
  const { state } = useApp()
  const { send, answerPermission } = useChat()
  const input = useRef<ChatInputHandle>(null)
  const dockInner = useRef<HTMLDivElement>(null)
  const [innerH, setInnerH] = useState(100)
  const [focused, setFocused] = useState(false)
  const [text, setText] = useState('')

  useEffect(() => {
    if (!dockInner.current) return
    const ro = new ResizeObserver(([e]) => setInnerH(e.borderBoxSize[0].blockSize))
    ro.observe(dockInner.current)
    return () => ro.disconnect()
  }, [])

  const kb = focused ? KEYBOARD_HEIGHT : 0
  const dockPad = focused ? 8 : 38
  const dockH = innerH + dockPad
  // Bot turns are keyed by their order, so the "thinking" row becomes the reply in place (avatar keeps animating)
  let bot = 0
  const lastBot = state.messages.filter((m) => m.from === 'ai').length - (state.busy ? 0 : 1)

  return (
    <div className="absolute inset-0 bg-muted">
      <div className="absolute inset-x-0 bottom-0" style={{ top: PANEL_COLLAPSED }}>
        <Conversation className="h-full" onPointerDown={() => focused && (document.activeElement as HTMLElement)?.blur()}>
          <ConversationContent
            className="min-h-full justify-end gap-5 px-4 pt-6 transition-[padding] duration-300 ease-ios"
            style={{ paddingBottom: dockH + kb + 12 }}
          >
            {state.messages.length === 0 && !state.busy && (
              <p className="pb-2 text-center text-muted-foreground">Опишите, что показать на виджете</p>
            )}
            {state.messages.map((m) => {
              if (m.from === 'user') return <UserMessage key={m.id}>{m.text}</UserMessage>
              const n = bot++
              return <BotMessage key={`bot-${n}`} text={m.text} live={n === lastBot} />
            })}
            {state.busy && <BotMessage key={`bot-${bot}`} live />}
          </ConversationContent>
        </Conversation>

        {/* Input dock: rides on top of the keyboard, thread blurs progressively underneath it */}
        <motion.div
          className="absolute inset-x-0 bottom-0 z-30"
          animate={{ y: -kb, paddingBottom: dockPad }}
          transition={KEYBOARD_SPRING}
        >
          <ProgressiveBlur side="bottom" height={dockH + 40} className="!z-0" />
          <div ref={dockInner} className="relative z-10">
            <ChatInput
              ref={input}
              suggestions={state.suggestions}
              disabled={state.busy}
              onSend={send}
              onFocusChange={setFocused}
              onTextChange={setText}
            />
          </div>
        </motion.div>
      </div>

      <WidgetPanel />
      <IOSKeyboard
        open={focused}
        autoShift={text === '' || /[.!?]\s$/.test(text)}
        onType={(s) => input.current?.type(s)}
        onBackspace={() => input.current?.backspace()}
        onReturn={() => input.current?.submit()}
      />
      <PermissionDrawer ask={state.permissionAsk?.permission} onAnswer={answerPermission} />
    </div>
  )
}
