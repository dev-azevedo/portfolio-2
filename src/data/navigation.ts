import type { Messages } from '@/i18n'

export type NavId = keyof Messages['nav']['items']

export interface NavEntry {
  id: NavId
  href: string
}

/**
 * Anchor ids are kebab-case English so they stay stable across locales. "Home"
 * is absent on purpose: the logo is the link back to the top.
 */
export const navItems: NavEntry[] = [
  { id: 'services', href: '#services' },
  { id: 'projects', href: '#projects' },
  { id: 'process', href: '#process' },
  { id: 'experience', href: '#experience' },
  { id: 'contact', href: '#contact' },
]
