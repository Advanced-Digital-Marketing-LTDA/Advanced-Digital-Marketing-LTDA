import type { Handle, ServerInit } from '@sveltejs/kit'
import { building } from '$app/environment'
import { decideLocaleRequest } from '$lib/locale'
import { startCountryDatabaseUpdates } from '$lib/server/visitor-country'
import { isSensitiveAnalyticsUrl, sensitiveDocumentReferrerPolicy } from '$lib/analytics-privacy'
import { legacyRedirectResponse } from '$lib/legacy-redirects'

// Must match the attributes on the opening tag in src/app.html exactly.
const TEMPLATE_LANGUAGE = 'lang="en" translate="no"'

function setDocumentLanguage(language: string) {
  return ({ html }: { html: string }): string => {
    if (!html.includes(TEMPLATE_LANGUAGE)) throw new Error(`src/app.html no longer contains ${TEMPLATE_LANGUAGE}, so the page language cannot be set`)
    return html.replace(TEMPLATE_LANGUAGE, `lang="${language}" translate="no"`)
  }
}

export const init: ServerInit = () => {
  if (!building) startCountryDatabaseUpdates()
}

export const handle: Handle = async ({ event, resolve }) => {
  const sensitive = isSensitiveAnalyticsUrl(event.url)
  const legacy = legacyRedirectResponse(event.request.method, event.url, sensitive)
  if (legacy) return legacy
  // Redirect the root to /pt-br/ when the language cookie says pt-BR.
  const decision = decideLocaleRequest({
    method: event.request.method,
    pathname: event.url.pathname,
    search: event.url.search,
    language: event.cookies.get('language'),
  })
  if (decision.type === 'redirect') {
    return new Response(null, {
      status: 307,
      headers: {
        Location: new URL(decision.location, event.url).toString(),
        'Cache-Control': 'private, no-store',
        ...(sensitive ? { 'Referrer-Policy': 'no-referrer' } : {}),
      },
    })
  }

  const language = event.url.pathname === '/pt-br' || event.url.pathname.startsWith('/pt-br/') ? 'pt-BR' : 'en'

  const response = await resolve(event, {
    transformPageChunk: setDocumentLanguage(language),
  })
  if (sensitive) response.headers.set('Referrer-Policy', sensitiveDocumentReferrerPolicy(event.url))
  // The root HTML depends on the language cookie (307 vs 200 above): if Bunny
  // cached it, a visitor with language=pt-BR could be served the English root
  // without ever reaching this hook. The root must never be shared-cacheable.
  if (event.url.pathname === '/') {
    response.headers.set('Cache-Control', 'private, no-store')
  }
  return response
}
