import type { SocialLink } from '@/types/content'

export const GITHUB_URL = 'https://github.com/dev-azevedo'
export const LINKEDIN_URL = 'https://www.linkedin.com/in/dev-azevedo'
export const EMAIL = 'dev.azevedo@outlook.com'

export const WHATSAPP_NUMBER = '5541987674595'

/** wa.me link with a pre-filled message, so each CTA says where the lead came from. */
export function waLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const socials: SocialLink[] = [
  {
    id: 'linkedin',
    href: LINKEDIN_URL,
    external: true,
    icon: 'simple-icons:linkedin',
    label: { 'pt-BR': 'LinkedIn', en: 'LinkedIn' },
    a11yLabel: { 'pt-BR': 'Perfil no LinkedIn', en: 'LinkedIn profile' },
  },
  {
    id: 'github',
    href: GITHUB_URL,
    external: true,
    icon: 'simple-icons:github',
    label: { 'pt-BR': 'GitHub', en: 'GitHub' },
    a11yLabel: { 'pt-BR': 'Perfil no GitHub', en: 'GitHub profile' },
  },
  {
    id: 'email',
    href: `mailto:${EMAIL}`,
    external: false,
    icon: 'lucide:mail',
    label: { 'pt-BR': EMAIL, en: EMAIL },
    a11yLabel: {
      'pt-BR': 'Enviar e-mail para Jhonatan Azevedo',
      en: 'Email Jhonatan Azevedo',
    },
  },
]
