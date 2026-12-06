import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { cn } from '@/lib/utils'

/** iPhone 390pt portrait keyboard without the predictive bar: 216pt of keys + 75pt strip (globe, mic, home indicator) */
export const KEYBOARD_HEIGHT = 291
export const KEYBOARD_SPRING = { type: 'spring', stiffness: 420, damping: 42, mass: 1 } as const

const ABC = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const NUM = ['1234567890', '-/:;()$&@"', '.,?!\'']

/**
 * Drawn iOS system keyboard (English QWERTY) for the prototype: the real one can't show inside the phone frame.
 * Every key types into the focused field; keys never take focus (pointerdown is prevented), so the caret stays put.
 * Letters show lowercase, Shift lights up automatically at the start of a sentence, Backspace repeats when held.
 */
export function IOSKeyboard({ open, autoShift, onType, onBackspace, onReturn }: {
  open: boolean
  autoShift: boolean
  onType: (s: string) => void
  onBackspace: () => void
  onReturn: () => void
}) {
  const [shift, setShift] = useState<boolean | null>(null) // null = follow autoShift
  const [nums, setNums] = useState(false)
  const caps = shift ?? autoShift

  const type = (ch: string) => {
    onType(caps && !nums ? ch.toUpperCase() : ch)
    setShift(null)
  }

  const rows = nums ? NUM : ABC
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="kb"
          initial={{ y: KEYBOARD_HEIGHT }}
          animate={{ y: 0 }}
          exit={{ y: KEYBOARD_HEIGHT }}
          transition={KEYBOARD_SPRING}
          onPointerDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 bottom-0 z-40 select-none bg-[#D1D3D9]/85 px-[3px] pt-2 backdrop-blur-xl"
          style={{ height: KEYBOARD_HEIGHT, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif" }}
        >
          <div className="flex flex-col gap-3">
            <Row>{[...rows[0]].map((c) => <Key key={c} label={caps && !nums ? c.toUpperCase() : c} onPress={() => type(c)} />)}</Row>
            <Row className={nums ? undefined : 'px-[19px]'}>{[...rows[1]].map((c) => <Key key={c} label={caps && !nums ? c.toUpperCase() : c} onPress={() => type(c)} />)}</Row>
            <Row>
              {nums ? (
                <Fn className="w-[46px] text-[15px]" onPress={() => {}}>#+=</Fn>
              ) : (
                <Fn className={cn('w-[42px]', caps && 'bg-white')} onPress={() => setShift(!caps)} aria-label="Shift">
                  <ShiftIcon filled={caps} />
                </Fn>
              )}
              <div className="flex flex-1 justify-center gap-[6px] px-[8px]">
                {[...rows[2]].map((c) => (
                  <Key key={c} label={caps && !nums ? c.toUpperCase() : c} onPress={() => type(c)} className={nums ? 'w-[46px] flex-none' : 'w-[33px] flex-none'} />
                ))}
              </div>
              <Fn className="w-[42px]" onPress={onBackspace} repeat aria-label="Delete"><BackspaceIcon /></Fn>
            </Row>
            <Row>
              <Fn className="w-[88px] text-[16px]" onPress={() => setNums(!nums)}>{nums ? 'ABC' : '123'}</Fn>
              <Key label="space" className="flex-1 text-[16px]" onPress={() => { onType(' '); setShift(null) }} noPopup />
              <Fn className="w-[88px] bg-[#0A84FF] text-[16px] text-white active:bg-[#0A84FF]/80" onPress={onReturn}>send</Fn>
            </Row>
          </div>
          {/* Bottom strip: globe and dictation */}
          <div className="absolute inset-x-0 top-[226px] flex justify-between px-[22px] text-[#50555C]">
            <GlobeIcon />
            <MicIcon />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const Row = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn('flex h-[42px] gap-[6px]', className)}>{children}</div>

/** Letter key: white, shows the iOS callout (an enlarged copy above the finger) while pressed */
function Key({ label, onPress, className, noPopup }: { label: string; onPress: () => void; className?: string; noPopup?: boolean }) {
  const [down, setDown] = useState(false)
  return (
    <button
      type="button"
      tabIndex={-1}
      onPointerDown={(e) => { e.preventDefault(); setDown(true); onPress() }}
      onPointerUp={() => setDown(false)}
      onPointerLeave={() => setDown(false)}
      className={cn(
        'relative flex-1 rounded-[7px] bg-white text-[23px] leading-none text-black shadow-[0_1px_0_rgba(0,0,0,0.3)]',
        noPopup && down && 'bg-[#ABB0BA]',
        className,
      )}
    >
      {label}
      {down && !noPopup && (
        <span className="pointer-events-none absolute -inset-x-[7px] bottom-[calc(100%-6px)] z-10 flex h-[56px] items-start justify-center rounded-[10px] bg-white pt-1.5 text-[34px] shadow-[0_2px_8px_rgba(0,0,0,0.25)]">
          {label}
        </span>
      )}
    </button>
  )
}

/** Gray function key; `repeat` keeps firing while held (Backspace) */
function Fn({ children, onPress, className, repeat, ...rest }: {
  children: ReactNode; onPress: () => void; className?: string; repeat?: boolean; 'aria-label'?: string
}) {
  const timer = useRef<number | null>(null)
  const stop = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null } }
  const down = (e: PointerEvent) => {
    e.preventDefault()
    onPress()
    if (!repeat) return
    const loop = (ms: number) => { timer.current = window.setTimeout(() => { onPress(); loop(80) }, ms) }
    loop(450)
  }
  return (
    <button
      type="button"
      tabIndex={-1}
      onPointerDown={down}
      onPointerUp={stop}
      onPointerLeave={stop}
      className={cn('grid shrink-0 place-items-center rounded-[7px] bg-[#ABB0BA] text-black shadow-[0_1px_0_rgba(0,0,0,0.3)] active:bg-white', className)}
      {...rest}
    >
      {children}
    </button>
  )
}

const ShiftIcon = ({ filled }: { filled: boolean }) => (
  <svg width="20" height="19" viewBox="0 0 20 19" fill={filled ? 'black' : 'none'} stroke="black" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M10 1.5 1.8 10.2h4.6v7.1h7.2v-7.1h4.6L10 1.5Z" />
  </svg>
)
const BackspaceIcon = () => (
  <svg width="24" height="18" viewBox="0 0 24 18" fill="none" stroke="black" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    <path d="M7.5 1.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13L1.5 9l6-7.5Z" />
    <path d="m11 6 6 6m0-6-6 6" />
  </svg>
)
const GlobeIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.6 2.8 3.9 6 3.9 9.5S14.6 18.7 12 21.5C9.4 18.7 8.1 15.5 8.1 12S9.4 5.3 12 2.5Z" />
  </svg>
)
const MicIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" />
  </svg>
)
