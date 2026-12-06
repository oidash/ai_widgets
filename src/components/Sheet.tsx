import type { ReactNode } from 'react'
import s from './Sheet.module.css'

/** Modal bottom sheet with grabber and dimmed backdrop. Tap backdrop to close. */
export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className={s.root}>
      <div className={s.backdrop} onClick={onClose} />
      <div className={s.sheet}>
        <div className={s.grabber} />
        {children}
      </div>
    </div>
  )
}
