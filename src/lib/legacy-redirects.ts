import { LEGAL_ROUTES } from './legal-routes.ts'
import { normalizePath } from './path.ts'

/**
 * Old legal-page URLs from the previous site, permanently moved to the
 * current Privacy Policy and Terms of Service routes.
 */
const LEGACY_REDIRECTS: Record<string, string> = {
  '/privacy-policy': LEGAL_ROUTES.privacy['en-US'],
  '/terms-of-service': LEGAL_ROUTES.terms['en-US'],
  '/politica-de-privacidade': LEGAL_ROUTES.privacy['pt-BR'],
}

/** The new location (query kept) for an old legal URL, with or without its trailing slash. */
export function legacyRedirectFor(pathname: string, search: string): string | undefined {
  const target = LEGACY_REDIRECTS[normalizePath(pathname)]
  return target ? `${target}${search}` : undefined
}
