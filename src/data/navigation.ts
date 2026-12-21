import type { Messages } from '@/i18n'
import type { IconName } from '@/types/content'

export type NavId = keyof Messages['nav']['items']

export interface NavEntry {
  id: NavId
  href: string
  /** Shown in the mobile bottom bar. */
  icon: IconName
}

/**
 * Anchor ids are kebab-case English so they stay stable across locales. "Home"
 * is absent on purpose: the logo is the link back to the top.
 */
export const navItems: NavEntry[] = [
  { id: 'services', href: '#services', icon: 'lucide:layout-grid' },
  { id: 'projects', href: '#projects', icon: 'lucide:folder-kanban' },
  { id: 'process', href: '#process', icon: 'lucide:route' },
  { id: 'experience', href: '#experience', icon: 'lucide:briefcase-business' },
  { id: 'contact', href: '#contact', icon: 'lucide:send' },
]
