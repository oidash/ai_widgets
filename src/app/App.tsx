import { AppProvider, useApp } from './store'
import { PhoneFrame } from '@/components/PhoneFrame'
import { HomeScreen } from '@/screens/HomeScreen'
import { ChatScreen } from '@/screens/chat/ChatScreen'

function Screens() {
  const { state } = useApp()
  return (
    // key replays the enter animation on each screen change
    <div key={state.screen} className="absolute inset-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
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
