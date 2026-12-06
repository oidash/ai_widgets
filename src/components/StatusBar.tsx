/** Static iOS status bar (9:41, signal, wifi, battery). Hidden on real phones. */
export function StatusBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[90] flex h-[54px] items-center justify-between pt-1 pr-[34px] pl-[52px] max-[500px]:hidden">
      <span className="text-[17px] font-semibold tracking-tight">9:41</span>
      <span className="flex items-center gap-1.5">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.1-1.1A10 10 0 0 0 8 1 10 10 0 0 0 .9 3.8L2 4.9a8.5 8.5 0 0 1 6-2.4Zm0 3c1.5 0 2.8.6 3.9 1.5L13 5.9A7 7 0 0 0 8 4a7 7 0 0 0-5 1.9L4.1 7c1-1 2.4-1.5 3.9-1.5Zm0 3c.7 0 1.3.3 1.8.7L8 11 6.2 9.2c.5-.4 1.1-.7 1.8-.7Z"/></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".35"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity=".4"/></svg>
      </span>
    </div>
  )
}
