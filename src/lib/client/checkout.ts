/**
 * Shared browser-side checkout fetch.
 *
 * POSTs the checkout payload to the Stripe checkout endpoint
 * (`CHECKOUT_ENDPOINT`, shared by both locales) with a bounded abort timer. The timer is deliberately LONGER than the server's
 * Stripe request timeout (`STRIPE_REQUEST_TIMEOUT_MS`): the browser clock
 * starts when the fetch is issued and therefore also covers browser→function
 * latency and server processing, so an equal or shorter client timeout could
 * abort right as the server returns the checkout URL (guarded by
 * `checkout-timeouts.unit.test.ts` via `CHECKOUT_REQUEST_TIMEOUT_MS`).
 *
 * Returns the server's checkout URL, or the machine-readable error code from
 * the response body (undefined when the body carries no code). Failures are
 * logged loudly client-side; each caller maps codes to its own user copy.
 */
import { CHECKOUT_REQUEST_TIMEOUT_MS } from '$lib/constants'
import type { Locale } from '$lib/locale'
import { L, resolveCopy, type CopySource } from '$lib/localized-copy'

export type CheckoutFetchResult = { ok: true; checkoutUrl: string } | { ok: false; errorCode?: string }

/** The one checkout endpoint: every locale pays through Stripe. */
export const CHECKOUT_ENDPOINT = '/api/checkout/stripe'

/** Page sections a checkout starts from; Stripe's back link returns to them. */
export const CHECKOUT_SECTIONS = ['subscribe', 'builds', 'apps'] as const
export type CheckoutSection = (typeof CHECKOUT_SECTIONS)[number]

/**
 * One idempotency key per payload. A retry of the SAME payload reuses the key,
 * so Stripe dedupes it instead of creating a second payable checkout when the
 * response was lost. A changed payload gets a new key.
 */
export function createIdempotencyKeys(): (fingerprint: string) => string {
  let current: { fingerprint: string; key: string } | undefined
  return (fingerprint) => {
    if (current?.fingerprint !== fingerprint) current = { fingerprint, key: crypto.randomUUID() }
    return current.key
  }
}

type ServerErrorCopy = Record<'missingCredentials' | 'clientAddressUnavailable' | 'rateLimited', string>
const SERVER_ERROR_COPY: CopySource<ServerErrorCopy> = {
  missingCredentials: L('Payments are not configured yet. Please try again later.', 'O pagamento ainda não está configurado. Tente novamente mais tarde.'),
  clientAddressUnavailable: L('Could not identify your connection. Please try again later.', 'Não foi possível identificar sua conexão. Tente novamente mais tarde.'),
  rateLimited: L('Too many attempts. Please try again in a few minutes.', 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'),
}

/** User copy for the errors any checkout form can get, or undefined for the form's own codes. */
export function checkoutServerError(code: string | undefined, locale: Locale): string | undefined {
  const text = resolveCopy<ServerErrorCopy>(SERVER_ERROR_COPY, locale)
  switch (code) {
    case 'missing_credentials':
      return text.missingCredentials
    case 'client_address_unavailable':
      return text.clientAddressUnavailable
    case 'rate_limited':
      return text.rateLimited
    default:
      return undefined
  }
}

export async function fetchCheckoutUrl(body: unknown): Promise<CheckoutFetchResult> {
  const endpoint = CHECKOUT_ENDPOINT
  const controller = new AbortController()
  const timeout = globalThis.setTimeout(() => controller.abort(), CHECKOUT_REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    const raw: unknown = await response.json().catch(() => undefined)
    const parsed =
      typeof raw === 'object' && raw !== null && !Array.isArray(raw)
        ? (raw as { checkoutUrl?: unknown; error?: unknown })
        : undefined
    if (!response.ok) {
      return { ok: false, errorCode: typeof parsed?.error === 'string' ? parsed.error : undefined }
    }
    if (typeof parsed?.checkoutUrl !== 'string') {
      // A 200 without a usable checkoutUrl (or a non-JSON body from a gateway
      // or truncated upstream response) is a malformed success: log it loudly
      // and fail with a stable code instead of a silent generic error
      // (AGENTS.md: no silent fallbacks).
      console.error(`[checkout] malformed success response from ${endpoint}`, raw)
      return { ok: false, errorCode: 'invalid_response' }
    }
    return { ok: true, checkoutUrl: parsed.checkoutUrl }
  } catch (error) {
    // Fail loudly on the client log; keep the generic message user-facing.
    console.error(`[checkout] request to ${endpoint} failed`, error)
    return { ok: false }
  } finally {
    globalThis.clearTimeout(timeout)
  }
}
