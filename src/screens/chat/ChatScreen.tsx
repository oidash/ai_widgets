import { useApp } from '@/app/store'
import { useChat } from '@/app/useChat'
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation'
import { WidgetPanel, PANEL_COLLAPSED } from './WidgetPanel'
import { ChatInput } from './ChatInput'
import { PermissionDrawer } from './PermissionDrawer'
import { cn } from '@/lib/utils'

/**
 * Screen 2. Widget panel on top (expands like a sheet), conversation in the middle,
 * Suggestions + input at the bottom, permission drawer when a prompt needs access.
 */
export function ChatScreen() {
  const { state } = useApp()
  const { send, answerPermission } = useChat()

  return (
    <div className="absolute inset-0 bg-muted">
      <div className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: PANEL_COLLAPSED }}>
        <Conversation className="flex-1 animate-in fade-in duration-300">
          <ConversationContent className="gap-3 px-4 pt-6">
            {state.messages.length === 0 && (
              <p className="pt-6 text-center text-muted-foreground">Опишите, что показать на виджете</p>
            )}
            {state.messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'max-w-[80%] rounded-[20px] px-4 py-2 text-[16px] leading-snug',
                  m.from === 'user' ? 'self-end bg-primary text-primary-foreground' : 'self-start bg-background',
                )}
              >
                {m.text}
              </div>
            ))}
            {state.busy && <div className="self-start rounded-[20px] bg-background px-4 py-2 text-muted-foreground">Собираю виджет…</div>}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <ChatInput suggestions={state.suggestions} disabled={state.busy} onSend={send} />
      </div>

      <WidgetPanel />
      <PermissionDrawer ask={state.permissionAsk?.permission} onAnswer={answerPermission} />
    </div>
  )
}
