import { AnimatePresence, motion } from 'motion/react'
import { permissionCopy } from '@/data/aiScript'
import type { Permission } from '@/data/types'
import { FramedPhotoIcon, GlobePinIcon } from '@/components/PermissionIcons'

/**
 * iOS system permission alert (centred, frosted, blue text buttons), drawn inside the phone frame.
 * Photos uses the iOS 17+ layout: Limit Access… / Allow Full Access / Don’t Allow, stacked.
 * Other permissions: Don’t Allow | Allow side by side.
 */
export function PermissionAlert({ ask, onAnswer }: { ask?: Permission; onAnswer: (allow: boolean) => void }) {
  const copy = ask ? permissionCopy[ask] : undefined
  const buttons: { label: string; allow: boolean; bold?: boolean }[] = ask === 'photos'
    ? [{ label: 'Limit Access…', allow: true }, { label: 'Allow Full Access', allow: true }, { label: 'Don’t Allow', allow: false, bold: true }]
    : [{ label: 'Don’t Allow', allow: false }, { label: 'Allow', allow: true, bold: true }]
  const stacked = buttons.length > 2

  return (
    <AnimatePresence>
      {ask && copy && (
        <motion.div
          key="alert"
          className="absolute inset-0 z-[60] grid place-items-center bg-black/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif" }}
        >
          <motion.div
            role="alertdialog"
            aria-label={copy.title}
            initial={{ scale: 1.12, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 34 }}
            className="w-[270px] overflow-hidden rounded-[14px] bg-[#F2F2F2]/95 text-center backdrop-blur-2xl backdrop-saturate-150"
          >
            <div className="px-4 pt-[19px] pb-[18px]">
              {ask === 'location' && <div className="mb-2.5 flex justify-center"><GlobePinIcon size={72} /></div>}
              {ask === 'photos' && <div className="mb-3 flex justify-center"><FramedPhotoIcon size={68} /></div>}
              <div className="text-[17px] leading-[22px] font-semibold text-black">{copy.title}</div>
              <div className="mt-0.5 text-[13px] leading-[16px] text-black">{copy.text}</div>
            </div>
            <div className={stacked ? 'flex flex-col' : 'grid grid-cols-2'}>
              {buttons.map((b, i) => (
                <button
                  key={b.label}
                  onClick={() => onAnswer(b.allow)}
                  className={[
                    'h-11 border-t-[0.5px] border-black/20 text-[17px] text-[#007AFF] active:bg-black/5',
                    b.bold ? 'font-semibold' : '',
                    !stacked && i === 0 ? 'border-r-[0.5px]' : '',
                  ].join(' ')}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
