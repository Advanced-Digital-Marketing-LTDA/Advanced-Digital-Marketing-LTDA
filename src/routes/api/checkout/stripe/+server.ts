import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { LOCALES, type Locale } from '$lib/locale'
import { PricingError } from '$lib/server/pricing'
import { StripeError, computeUsdMonthlyQuote, createCheckoutSession, type CreateCheckoutSessionInput } from '$lib/server/stripe'
import { isValidEmail, stripeCheckoutUrls } from '$lib/server/checkout'
import { parseJsonBody, resolveClientAddress, rateLimitOrError, upstreamErrorResponse } from '$lib/server/api-route'
import {
  PLAN_CURRENCY,
  isPlanProduct,
  isPlanTier,
  isPlanTerm,
  planExternalReference,
  planPrice,
  planTermNotice,
  planTitle,
} from '$lib/plans'

// Monthly Stripe Checkout for both locales. Subscription packages are billed in
// USD on both (the locale only picks the line-item names and the
// success/cancel URLs); website and app plans are billed in the locale's currency (USD
// or BRL). All amounts are derived server-side — a browser-supplied amount is
// never accepted.
export const prerender = false
export const trailingSlash = 'ignore'

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

type ValidPayload =
  | { flow: 'subscription'; email: string; serviceIds: unknown; config: unknown; idempotencyKey: string; locale: Locale }
  | { flow: 'plan'; product: unknown; tier: unknown; term: unknown; idempotencyKey: string; locale: Locale }

type ValidationOutcome = { payload: ValidPayload } | { error: string }

const isLocale = (value: unknown): value is Locale => (LOCALES as readonly unknown[]).includes(value)

function validatePayload(body: Record<string, unknown>): ValidationOutcome {
  // Only the site's own locales are accepted; anything else is rejected
  // loudly instead of silently falling back to one locale's copy and URLs.
  if (!isLocale(body.locale)) return { error: 'invalid_locale' }
  const locale = body.locale
  const idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : ''
  if (!UUID_V4_RE.test(idempotencyKey)) return { error: 'invalid_idempotency_key' }

  if (body.flow === 'plan') {
    return { payload: { flow: 'plan', product: body.product, tier: body.tier, term: body.term, idempotencyKey, locale } }
  }
  if (body.flow === 'subscription') {
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    if (!isValidEmail(email)) return { error: 'invalid_email' }
    return {
      payload: {
        flow: 'subscription',
        email,
        serviceIds: body.serviceIds,
        config: body.config,
        idempotencyKey,
        locale,
      },
    }
  }
  return { error: 'invalid_plan' }
}

type CheckoutDetails = Pick<
  CreateCheckoutSessionInput,
  'currency' | 'externalReference' | 'lineItems' | 'customerEmail' | 'submitMessage'
>

function subscriptionCheckout(flow: Extract<ValidPayload, { flow: 'subscription' }>): CheckoutDetails {
  const quote = computeUsdMonthlyQuote(flow.serviceIds, flow.config, flow.locale)
  return {
    currency: 'usd',
    externalReference: quote.externalReference,
    lineItems: quote.items.map((item) => ({ name: item.name, unitAmount: item.monthlyUSD, quantity: 1 })),
    customerEmail: flow.email,
  }
}

function planCheckout(flow: Extract<ValidPayload, { flow: 'plan' }>): CheckoutDetails {
  const { product, tier, term, locale } = flow
  if (!isPlanProduct(product) || !isPlanTier(tier) || !isPlanTerm(term)) {
    throw new PricingError('invalid_plan', 'Invalid plan selection')
  }
  return {
    currency: PLAN_CURRENCY[locale],
    externalReference: planExternalReference(product, tier, term),
    lineItems: [{ name: planTitle(locale, product, tier, term), unitAmount: planPrice(locale, product, tier, term), quantity: 1 }],
    customerEmail: '',
    submitMessage: planTermNotice(locale, term),
  }
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
  const parsed = await parseJsonBody(request)
  if ('response' in parsed) return parsed.response

  const validated = validatePayload(parsed.payload)
  if ('error' in validated) return json({ error: validated.error }, { status: 400 })

  const resolved = resolveClientAddress(getClientAddress, 'checkout-stripe')
  if ('response' in resolved) return resolved.response

  const rateLimited = rateLimitOrError('stripeCreate', resolved.address, 'checkout-stripe', 'Stripe checkout creation')
  if ('response' in rateLimited) return rateLimited.response

  const { payload } = validated
  let details: CheckoutDetails
  try {
    details = payload.flow === 'subscription' ? subscriptionCheckout(payload) : planCheckout(payload)
  } catch (error) {
    if (error instanceof PricingError) {
      return json({ error: error.code }, { status: 400 })
    }
    throw error
  }

  const { successUrl, cancelUrl } = stripeCheckoutUrls(payload.locale)
  try {
    const session = await createCheckoutSession({
      ...details,
      successUrl,
      cancelUrl,
      idempotencyKey: payload.idempotencyKey,
    })
    return json({ checkoutUrl: session.checkoutUrl })
  } catch (error) {
    if (error instanceof StripeError) {
      return upstreamErrorResponse(error, 'checkout-stripe', 'Stripe checkout session creation')
    }
    throw error
  }
}
