import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CHAT_COPY, useApp } from '@/app/store'
import { STEP } from '@/data/aiScript'
import { useChat } from '@/app/useChat'
import { Conversation, ConversationContent } from '@/components/ai-elements/conversation'
import { useStickToBottomContext } from 'use-stick-to-bottom'
import { BotMessage, UserMessage } from '@/components/chat/Message'
import { IOSKeyboard, KEYBOARD_HEIGHT, KEYBOARD_SPRING } from '@/components/IOSKeyboard'
import { WidgetPanel, isFloating, panelHeight } from './WidgetPanel'
import { ChatInput, type ChatInputHandle } from './ChatInput'
import { PermissionDrawer } from './PermissionDrawer'

/**
 * Screen 2. Widget panel on top (expands like a sheet), the thread below it anchored to the bottom,
 * so turns appear right above the input. Input dock (Suggestions + field) floats over the thread on a
 * soft white blur (keyboard open only, below the bubbles); tapping the field raises the drawn iOS keyboard and the dock rides up on top of it.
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
      <div className="absolute inset-0">
        {/* Soft white blur behind the input, only while typing. Bottom-most layer: bubbles stay sharp above it */}
        <AnimatePresence>
          {focused && (
            <motion.div
              key="input-blur"
              aria-hidden
              className="pointer-events-none absolute inset-x-0 z-0"
              style={{ bottom: KEYBOARD_HEIGHT, height: dockH + 80 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <div className="absolute -inset-x-10 -bottom-10 top-6 rounded-[50%] bg-white blur-2xl" />
            </motion.div>
          )}
        </AnimatePresence>
        <Conversation className="relative z-10 h-full" onPointerDown={() => focused && (document.activeElement as HTMLElement)?.blur()}>
          <ConversationContent
            className="min-h-full justify-end gap-5 px-4"
            style={{ paddingTop: panelHeight(state.ready, isFloating(state.chatMode, state.draft.size)) + 8, paddingBottom: dockH + kb + 32 }}
          >
            {state.messages.map((m) => {
              if (m.from === 'user') return <UserMessage key={m.id}>{m.text}</UserMessage>
              const n = bot++
              return <BotMessage key={`bot-${n}`} text={m.text} live={n === lastBot} />
            })}
            {state.busy && <BotMessage key={`bot-${bot}`} live />}
          </ConversationContent>
          <KeepBottom trigger={focused} />
        </Conversation>

        {/* Input dock: rides on top of the keyboard, thread blurs progressively underneath it */}
        <motion.div
          className="absolute inset-x-0 bottom-0 z-30"
          // The expanded sheet covers everything: the input and suggestions step away under it
          animate={{ y: state.expanded ? 40 : -kb, opacity: state.expanded ? 0 : 1, paddingBottom: dockPad }}
          style={{ pointerEvents: state.expanded ? 'none' : undefined }}
          transition={KEYBOARD_SPRING}
        >
          <div ref={dockInner}>
            <ChatInput
              ref={input}
              suggestions={state.suggestions}
              disabled={state.busy}
              onSend={send}
              onFocusChange={setFocused}
              onTextChange={setText}
              placeholder={CHAT_COPY[state.chatMode].placeholder}
              onPhoto={() => send(STEP.photo)}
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

/** The thread gets shorter when the keyboard comes up: keep the latest turn in view */
function KeepBottom({ trigger }: { trigger: unknown }) {
  const { scrollToBottom } = useStickToBottomContext()
  useEffect(() => {
    const t = setTimeout(() => scrollToBottom('smooth'), 30)
    return () => clearTimeout(t)
  }, [trigger, scrollToBottom])
  return null
}
