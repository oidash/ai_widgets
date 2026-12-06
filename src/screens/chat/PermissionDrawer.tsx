import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { usePhoneScreen } from '@/components/PhoneFrame'
import { permissionCopy } from '@/data/aiScript'
import type { Permission } from '@/data/types'
import locationArt from '@/assets/perm-location.png'
import photosArt from '@/assets/perm-photos.png'

/** 3D illustration above the title (Daria's art) */
const ART: Partial<Record<Permission, string>> = { location: locationArt, photos: photosArt }

/**
 * Bottom drawer (vaul) asking for a system permission. Swipe down or tap outside = "Don’t Allow".
 * Portals into the phone screen so it stays inside the frame.
 */
export function PermissionDrawer({ ask, onAnswer }: { ask?: Permission; onAnswer: (allow: boolean) => void }) {
  const container = usePhoneScreen()
  const copy = ask ? permissionCopy[ask] : undefined
  return (
    <Drawer open={!!ask} onOpenChange={(open) => { if (!open && ask) onAnswer(false) }} container={container}>
      {/* Floating sheet: 8pt from the sides and the bottom, corners concentric with the screen; z above the
          phone frame's home indicator (z-100) so the indicator doesn't show over it (Daria) */}
      <DrawerContent className="!z-[110] !inset-x-2 !bottom-2 !rounded-[44px] !border-0 shadow-[0_10px_40px_rgba(0,0,0,0.18)]">
        <DrawerHeader className="items-center pt-4 text-center">
          {ask && ART[ask] && <img src={ART[ask]} alt="" className="mb-2 size-[120px] object-contain" />}
          <DrawerTitle className="font-display text-[22px]">{copy?.title}</DrawerTitle>
          <DrawerDescription className="text-[15px]">{copy?.text}</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="pb-6">
          <Button size="lg" className="h-[52px] rounded-2xl text-[17px]" onClick={() => onAnswer(true)}>Allow</Button>
          <Button size="lg" variant="ghost" className="h-[52px] rounded-2xl text-[17px]" onClick={() => onAnswer(false)}>Don’t Allow</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
