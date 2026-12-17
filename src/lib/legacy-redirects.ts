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

/**
 * A 301 to the new page (query kept) for a GET or HEAD of an old legal URL,
 * in any letter case, with or without its trailing slash; undefined for
 * anything else.
 */
export function legacyRedirectResponse(method: string, url: URL, sensitive: boolean): Response | undefined {
  if (method !== 'GET' && method !== 'HEAD') return undefined
  const target = LEGACY_REDIRECTS[normalizePath(url.pathname).toLowerCase()]
  if (!target) return undefined
  const headers: Record<string, string> = { Location: new URL(`${target}${url.search}`, url).toString() }
  if (sensitive) headers['Referrer-Policy'] = 'no-referrer'
  return new Response(null, { status: 301, headers })
}
