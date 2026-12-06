// Widgets from wigggle-ui (MIT, https://github.com/wigggle-ui/ui), small size (192×192).
// Loaded eagerly; shuffled once per page load.
import type { ComponentType } from 'react'

const modules = import.meta.glob<{ default: ComponentType }>('./widgets/*.tsx', { eager: true })

export type WiggleWidget = { id: string; Component: ComponentType }

export const allWidgets: WiggleWidget[] = Object.entries(modules).map(([path, m]) => ({
  id: path.replace('./widgets/', '').replace('.tsx', ''),
  Component: m.default,
}))

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const shuffledWidgets = shuffle(allWidgets)
export const widgetById = (id?: string) => allWidgets.find((w) => w.id === id)
