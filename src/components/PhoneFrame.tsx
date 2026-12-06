import { createContext, useContext, useState, type ReactNode } from 'react'
import { StatusBar } from './StatusBar'

/** The phone screen element: drawers portal into it so they stay inside the frame. */
const ScreenCtx = createContext<HTMLElement | null>(null)
export const usePhoneScreen = () => useContext(ScreenCtx)

/**
 * iPhone viewport 390x844. On desktop it draws a device frame;
 * on a real phone (≤500px wide) the frame disappears and the app is full-screen.
 * `transform` on the screen makes `position: fixed` children (vaul drawers) stay inside it.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<HTMLElement | null>(null)
  return (
    <div className="grid min-h-full place-items-center p-8 max-[500px]:h-dvh max-[500px]:p-0">
      <div className="rounded-[64px] bg-neutral-900 p-3 shadow-[0_0_0_2px_#3a3a3c,0_40px_80px_rgba(0,0,0,0.25)] max-[500px]:size-full max-[500px]:rounded-none max-[500px]:bg-transparent max-[500px]:p-0 max-[500px]:shadow-none">
        <div
          ref={setScreen}
          style={{ transform: 'translateZ(0)' }}
          className="relative isolate h-[844px] w-[390px] overflow-hidden rounded-[52px] bg-background max-[500px]:size-full max-[500px]:rounded-none"
        >
          <ScreenCtx.Provider value={screen}>{children}</ScreenCtx.Provider>
          <StatusBar />
          <div className="pointer-events-none absolute top-[11px] left-1/2 z-[100] h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black max-[500px]:hidden" />
          <div className="pointer-events-none absolute bottom-2 left-1/2 z-[100] h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-foreground max-[500px]:hidden" />
        </div>
      </div>
    </div>
  )
}
