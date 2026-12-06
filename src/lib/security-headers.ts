/**
 * Security headers sent on every response the `handle` hook produces (pages,
 * API routes and the hook's own locale redirects). The Content-Security-Policy
 * is configured separately in `svelte.config.js` (`kit.csp`) so SvelteKit can
 * nonce its own inline hydration script.
 *
 * Referrer-Policy here is the site default; contact and token-bearing
 * documents override it with a stricter value afterwards (see
 * `sensitiveDocumentReferrerPolicy`).
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
})

export function applySecurityHeaders(headers: Headers): void {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value)
}
