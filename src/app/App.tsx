import { AppProvider, useApp } from './store'
import { PhoneFrame } from '../components/PhoneFrame'
import { HomeScreen } from '../screens/HomeScreen'
import { EditorScreen } from '../screens/EditorScreen'
import { PreviewScreen } from '../screens/PreviewScreen'
import { HowToSheet } from '../screens/HowToSheet'
import { ConnectionsSheet } from '../screens/ConnectionsSheet'

function Screens() {
  const { state } = useApp()
  return (
    <>
      {/* key forces the enter animation on each screen change */}
      <div key={state.screen} style={{ position: 'absolute', inset: 0, animation: 'screen-in var(--dur) var(--ease)' }}>
        {state.screen === 'home' && <HomeScreen />}
        {state.screen === 'editor' && <EditorScreen />}
        {state.screen === 'preview' && <PreviewScreen />}
      </div>
      {state.sheet === 'howTo' && <HowToSheet />}
      {state.sheet === 'connections' && <ConnectionsSheet />}
    </>
  )
}

export function App() {
  return (
    <AppProvider>
      <PhoneFrame>
        <Screens />
      </PhoneFrame>
    </AppProvider>
  )
}
