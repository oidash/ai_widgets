# AI Widgets — prototype

Interactive prototype of an iPhone AI widget editor. Vite + React + TypeScript, no other dependencies.
Mock data, scripted "AI".

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

On desktop the app is drawn inside an iPhone frame (390×844). On a real phone (width ≤ 500px) it is full-screen.

## Flow

Home → Editor → Preview → How-to sheet → Home (with "Мои" shelf)

1. **Home** — gallery carousel ("Идеи") + "Опиши виджет" field. Quiet "Подключения" icon top right. "Мои" shelf appears after the first save. No tab bar.
2. **Editor** — widget pinned on top, S/M/L switch, chat in a bottom sheet. Generation is shown in place on the widget.
3. **Preview** — drag the chat sheet down (or tap its grabber / the widget). One CTA "Добавить на экран Домой".
4. **How-to sheet** — 3 steps (iOS can't add widgets programmatically), "Понятно" → Home.

Demo script: "Сделай виджет погоды" → "Добавь фото на фон" → "Добавь прогноз на неделю". Anything else → fallback "Пока я умею…" with chips.

## Structure

```
src/
  app/
    App.tsx           screen switch + sheets inside PhoneFrame
    store.tsx         all state + navigation (one reducer, useApp() hook)
  data/
    types.ts          WidgetSpec, ChatMessage
    templates.ts      gallery templates, newWidget()
    aiScript.ts       scripted AI: rules (regex → reply + patch) and fallback
  components/         shared UI, each with its .module.css
    PhoneFrame        device frame, Dynamic Island, home indicator
    StatusBar         static 9:41 status bar
    WidgetView        widget at real iOS sizes (S/M/L), placeholder content per kind
    Sheet             modal bottom sheet
    Button            primary CTA / plain text button
  screens/
    HomeScreen        screen 1
    editor/           screens 2–3: EditorScreen, ChatSheet (drag → preview), SizePager
    PreviewScreen     screen 4
    HowToSheet        screen 5
    ConnectionsSheet  "Подключения"
  styles/
    tokens.css        colors, radii, sizes, easing (CSS variables)
    global.css        reset + shared keyframes
```

## Where to change what

| Task | Files |
|---|---|
| Visual style (colors, fonts, radii) | `styles/tokens.css` |
| Widget look per kind / generation reveal | `components/WidgetView.*`, `screens/editor/EditorScreen.*` |
| AI replies, demo script, pickers | `data/aiScript.ts`, `screens/editor/ChatSheet.*` |
| Navigation / new screen | `app/store.tsx`, `app/App.tsx` |
| Gallery content | `data/templates.ts` |

## Status

Skeleton: all screens and navigation work end to end with placeholder visuals. Next: iOS visual style, widget rendering (weather + dog photo), generation reveal animation, chat pickers/permission cards, Undo.
