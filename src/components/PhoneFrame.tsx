import type { ReactNode } from 'react'
import s from './PhoneFrame.module.css'
import { StatusBar } from './StatusBar'

/**
 * iPhone 15/16-size viewport (390x844). On desktop it draws a device frame;
 * on a real phone (narrow screen) the frame disappears and the app is full-screen.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className={s.stage}>
      <div className={s.device}>
        <div className={s.screen}>
          {children}
          <StatusBar />
          <div className={s.island} />
          <div className={s.homeIndicator} />
        </div>
      </div>
    </div>
  )
}
