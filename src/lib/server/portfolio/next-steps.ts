import type { Locale } from '../../locale'
import { L, resolveCopy, type L10n } from '../../localized-copy'
import { SERVICE_ROUTES, type ServiceId } from '../../services'

/** Where the second button at the end of a portfolio page leads. */
const NEXT_STEPS = {
  'web-development': { label: L('See web development', 'Ver desenvolvimento web'), service: 'web-development', section: '' },
  'website-plans': { label: L('See website plans', 'Ver planos de site'), service: 'web-development', section: '#builds' },
  'app-plans': { label: L('See app plans', 'Ver planos de app'), service: 'web-development', section: '#apps' },
  'crm-management': { label: L('See CRM management', 'Ver gestão de CRM'), service: 'crm-management', section: '' },
  'technical-seo': { label: L('See technical SEO', 'Ver SEO técnico'), service: 'technical-seo', section: '' },
} satisfies Record<string, { label: L10n; service: ServiceId; section: string }>

export type NextStep = keyof typeof NEXT_STEPS

export function nextStepLink(step: NextStep, locale: Locale): { href: string; label: string } {
  const { label, service, section } = NEXT_STEPS[step]
  return { href: `${SERVICE_ROUTES[service][locale]}${section}`, label: resolveCopy<string>(label, locale) }
}
