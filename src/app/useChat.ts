import { useCallback } from 'react'
import { useApp } from './store'
import { fallbackFor, findRule, quoteReply, type AiReply } from '@/data/aiScript'

const GENERATION_MS = 2600 // long enough to see the img-fx generating effect on the card
const id = () => `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

/**
 * Chat logic: send a prompt → (maybe ask a permission) → scripted reply → patch the widget.
 * Several prompts in a row just keep patching the same draft.
 */
export function useChat() {
  const { state, dispatch } = useApp()

  const reply = useCallback((r: AiReply) => {
    dispatch({ type: 'setBusy', busy: true })
    setTimeout(() => {
      if (r.patch) dispatch({ type: 'updateDraft', patch: r.patch })
      dispatch({ type: 'addMessage', message: { id: id(), from: 'ai', text: r.text } })
      if (r.suggestions) dispatch({ type: 'setSuggestions', suggestions: r.suggestions })
      dispatch({ type: 'setAwaiting', awaiting: r.await })
      dispatch({ type: 'setBusy', busy: false })
    }, GENERATION_MS)
  }, [dispatch])

  const send = useCallback((text: string) => {
    const prompt = text.trim()
    if (!prompt || state.busy) return
    dispatch({ type: 'addMessage', message: { id: id(), from: 'user', text: prompt } })
    // The bot asked for the quote text: this message is the answer
    if (state.awaiting === 'quote') return reply(quoteReply(state.draft, prompt))
    const rule = findRule(prompt, state.draft)
    if (!rule) return reply(fallbackFor(state.draft))
    const p = rule.permission
    if (p && state.denied.includes(p) && rule.denied) return reply(rule.denied(state.draft))
    if (p && !state.granted.includes(p)) return dispatch({ type: 'askPermission', permission: p, prompt })
    reply(rule.reply(state.draft))
  }, [state.awaiting, state.busy, state.denied, state.granted, state.draft, dispatch, reply])

  /** Called by the permission drawer; resumes the prompt that needed it */
  const answerPermission = useCallback((allow: boolean) => {
    const ask = state.permissionAsk
    if (!ask) return
    dispatch({ type: 'answerPermission', allow })
    const rule = findRule(ask.prompt, state.draft)
    if (!rule) return
    reply(allow ? rule.reply(state.draft) : (rule.denied?.(state.draft) ?? fallbackFor(state.draft)))
  }, [state.permissionAsk, state.draft, dispatch, reply])

  return { send, answerPermission }
}
