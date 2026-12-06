# AI Widgets — prototype

Interactive prototype of an iPhone AI widget editor.
Vite + React + TypeScript + Tailwind v4 + Motion (morph Home CTA → chat input via shared `layoutId`) + Onest font + **shadcn/ui** + **AI Elements** (Suggestion, Conversation).
Mock data, scripted "AI".

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

On desktop the app is drawn inside an iPhone frame (390×844). On a real phone (width ≤ 500px) it is full-screen.

## Flow

1. **Home** — everything centred. Title + subtitle, 3D ring carousel of 5 cards (`components/Carousel3D.tsx`, drag to spin, front card = selected), CTA **Generate widget** over a white blur at the bottom; the "Готовые виджеты" grid peeks out from under the blur and scrolls up. A grid card → chat with that card.
2. **Chat** — widget panel on top with "Развернуть"; conversation; Suggestions + input at the bottom.
   - Tap "Развернуть" / the widget / drag the grabber down → the panel opens like a sheet, the widget scales up, **Использовать** appears.
   - **Использовать** → how-to block (3 steps to add the widget to the Home Screen) appears below.
   - Drag the grabber up or tap the chevron → collapse.
   - A prompt that needs access (location, photos, calendar, health) opens a **permission drawer**. Allow → reply applied; Don't allow → alternative reply. The answer is remembered.

Demo script: "Сделай виджет погоды" → "Добавь фото моей собаки на фон" → "Добавь прогноз на неделю". Anything unknown → fallback with suggestions.

## Structure

```
src/
  app/
    App.tsx             screen switch inside PhoneFrame
    store.tsx           all state + navigation (one reducer, useApp())
    useChat.ts          send prompt → permission? → scripted reply → patch widget
  data/
    types.ts            WidgetSpec, ChatMessage, Permission
    templates.ts        featured (carousel) + examples (grid), newWidget()
    aiScript.ts         rules (regex → reply/patch/suggestions, permission), fallback, permission copy
  components/
    ui/                 shadcn/ui (button, drawer, input-group, card, scroll-area, ...) — copied from registry, edit freely
    ai-elements/        AI Elements: suggestion, conversation
    goodui/             goodui chat-composer + model-picker (MIT, goodui.dev); helpers in lib/goodui-*
    wigggle/            wigggle-ui widgets (MIT, github.com/wigggle-ui/ui): 35 small + 7 wide (md-*) + 4 large (lg-*) in widgets/, their ui kit in ui/, registry.ts (random order per load), WiggleTile (scaled, non-interactive)
    widget/WidgetView   widget at real iOS sizes (S/M/L), placeholder content, scale prop
    PhoneFrame          device frame; drawers portal into the phone screen (usePhoneScreen)
    StatusBar           static 9:41 status bar
  screens/
    HomeScreen          screen 1
    chat/
      ChatScreen        screen 2 layout
      WidgetPanel       expandable top panel (drag/tap), "Использовать"
      HowToBlock        how-to-add block shown after "Использовать"
      ChatInput         Suggestions + InputGroup
      PermissionDrawer  vaul bottom drawer for permissions
  index.css             Tailwind + shadcn theme variables (colors, radius) + safe areas
```

## Where to change what

| Task | Files |
|---|---|
| Theme (colors, radius, font) | `src/index.css` |
| Home entrance animation (timing per element) | `components/Rise.tsx`, delays in `screens/HomeScreen.tsx` |
| Home carousel style (wiggle ↔ previous 3D) | `CAROUSEL` constant at the top of `screens/HomeScreen.tsx` |
| Gallery masonry (columns, gap, spans) | `components/ui/masonry.tsx`, `GALLERY_*` in `screens/HomeScreen.tsx` |
| Home content / layout (which widgets, order) | `data/templates.ts`, `components/wigggle/registry.ts`, `screens/HomeScreen.tsx` |
| Widget look per kind / generation reveal | `components/widget/WidgetView.tsx` |
| AI replies, prompts, permissions | `data/aiScript.ts`, `app/useChat.ts` |
| Expand/collapse behaviour, scale | `screens/chat/WidgetPanel.tsx` |
| Add a shadcn / AI Elements component | `npx shadcn@latest add <name>` or `npx shadcn@latest add @ai-elements/<name>` (see `components.json`) |

## Status

Structure on shadcn + AI Elements with placeholders everywhere. Next: visual polish, real widget rendering (weather + dog photo), generation reveal animation.
