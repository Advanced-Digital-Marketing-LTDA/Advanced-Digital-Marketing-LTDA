/**
 * Shared helpers for the Stripe checkout endpoint (spec §4, §8).
 * Kept out of `+server.ts` so they are importable by tests — SvelteKit
 * endpoint modules only export HTTP handlers and config keys.
 */

// Linear-time shape: the local and domain-run classes cannot match the literal
// separators ('@' and '.'), so each separator has exactly one match position
// and the engine never backtracks over overlapping repetitions.
const EMAIL_RE = /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/

/**
 * Basic email shape validation (max length per RFC 5321).
 *
 * The 254-character length guard below MUST stay in front of `EMAIL_RE.test`,
 * enforcing the RFC 5321 maximum address length (the regex itself is linear,
 * so it needs no bounding for backtracking).
 */
export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && EMAIL_RE.test(value)
}

/**
 * Back-links for the hosted checkout. The production hostname resolution is
 * shared with the contact form (`publicSiteOrigin()` in site-url.ts) and is
 * loud when it falls back to the canonical origin — see site-url.ts.
 */
import { CHECKOUT_SECTIONS } from '$lib/client/checkout'
import { SERVICES_INDEX_ROUTES, type Locale } from '$lib/locale'
import { normalizePath } from '$lib/path'
import { SERVICE_ROUTES } from '$lib/services'
import { publicSiteOrigin } from './site-url.ts'

/** Stripe return page per locale. */
const STRIPE_SUCCESS_PATHS: Record<Locale, string> = {
  'en-US': '/checkout/complete/',
  'pt-BR': '/pt-br/checkout/complete/',
}

// Stripe replaces this placeholder with the Checkout Session id on redirect;
// the return page needs it to verify the payment.
const STRIPE_SESSION_QUERY = '?session_id={CHECKOUT_SESSION_ID}'

/**
 * The page and section a buyer left, as a site path, or undefined when the
 * browser names anything but a page of that locale with a checkout section.
 */
export function checkoutReturnPath(locale: Locale, page: unknown, section: unknown): string | undefined {
  if (typeof page !== 'string') return undefined
  const routes = [SERVICES_INDEX_ROUTES[locale], ...Object.values(SERVICE_ROUTES).map((route) => route[locale])]
  const route = routes.find((candidate) => normalizePath(candidate) === normalizePath(page))
  const anchor = CHECKOUT_SECTIONS.find((candidate) => candidate === section)
  return route && anchor ? `${route}#${anchor}` : undefined
}

/** Success and cancel URLs for the Stripe hosted checkout. */
export function stripeCheckoutUrls(locale: Locale, returnPath: string): { successUrl: string; cancelUrl: string } {
  const origin = publicSiteOrigin()
  return {
    successUrl: new URL(STRIPE_SUCCESS_PATHS[locale], origin).toString() + STRIPE_SESSION_QUERY,
    cancelUrl: new URL(returnPath, origin).toString(),
  }
}
