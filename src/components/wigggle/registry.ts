// Widgets from wigggle-ui (MIT, https://github.com/wigggle-ui/ui).
// Files: widgets/<name>.tsx = small (192×192), widgets/md-<name>.tsx = medium (384×192), widgets/lg-<name>.tsx = large (384×384).
// Loaded eagerly; shuffled once per page load.
import type { ComponentType } from 'react'

const modules = import.meta.glob<{ default: ComponentType }>('./widgets/*.tsx', { eager: true })

export type WiggleSize = 'sm' | 'md' | 'lg'
export type WiggleWidget = { id: string; size: WiggleSize; Component: ComponentType }

/** Native pixel size of each wigggle-ui widget size */
export const WIGGLE_DIMS: Record<WiggleSize, { w: number; h: number }> = {
  sm: { w: 192, h: 192 },
  md: { w: 384, h: 192 },
  lg: { w: 384, h: 384 },
}

export const allWidgets: WiggleWidget[] = Object.entries(modules).map(([path, m]) => {
  const id = path.replace('./widgets/', '').replace('.tsx', '')
  const size: WiggleSize = id.startsWith('md-') ? 'md' : id.startsWith('lg-') ? 'lg' : 'sm'
  return { id, size, Component: m.default }
})

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const shuffledWidgets = shuffle(allWidgets)
export const widgetById = (id?: string) => allWidgets.find((w) => w.id === id)
