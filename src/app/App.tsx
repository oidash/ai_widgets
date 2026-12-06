import { AppProvider, useApp } from './store'
import { PhoneFrame } from '@/components/PhoneFrame'
import { HomeScreen } from '@/screens/HomeScreen'
import { ChatScreen } from '@/screens/chat/ChatScreen'

function Screens() {
  const { state } = useApp()
  return (
    // key replays the enter animation on each screen change. The chat screen animates its own parts,
    // so the Generate button can morph into its input without being faded by a wrapper.
    <div key={state.screen} className={state.screen === 'home' ? 'absolute inset-0 animate-in fade-in duration-300' : 'absolute inset-0'}>
      {state.screen === 'home' ? <HomeScreen /> : <ChatScreen />}
    </div>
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
