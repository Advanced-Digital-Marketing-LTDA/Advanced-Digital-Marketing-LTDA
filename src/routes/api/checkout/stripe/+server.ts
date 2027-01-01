import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { LOCALES, type Locale } from '$lib/locale'
import { PricingError, packageQuote } from '$lib/server/pricing'
import { StripeError, createCheckoutSession, type CreateCheckoutSessionInput } from '$lib/server/stripe'
import { checkoutReturnPath, stripeCheckoutUrls } from '$lib/server/checkout'
import { parseJsonBody, resolveClientAddress, rateLimitOrError, upstreamErrorResponse } from '$lib/server/api-route'
import {
  planCurrency,
  planExternalReference,
  planForReference,
  planLineItems,
  planTermNotice,
} from '$lib/plans'

// Stripe Checkout for both locales: monthly items, one-time items or both, billed in the locale's currency
// (USD or BRL). All amounts are derived server-side — a browser-supplied amount
// is never accepted.
export const prerender = false
export const trailingSlash = 'ignore'

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

type ValidPayload = { idempotencyKey: string; locale: Locale; returnPath: string } & (
  | { flow: 'subscription'; serviceIds: unknown; config: unknown; term: unknown }
  | { flow: 'plan'; plan: unknown }
)

type ValidationOutcome = { payload: ValidPayload } | { error: string }

const isLocale = (value: unknown): value is Locale => (LOCALES as readonly unknown[]).includes(value)

function validatePayload(body: Record<string, unknown>): ValidationOutcome {
  // Only the site's own locales are accepted; anything else is rejected
  // loudly instead of silently falling back to one locale's copy and URLs.
  if (!isLocale(body.locale)) return { error: 'invalid_locale' }
  const locale = body.locale
  const idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : ''
  if (!UUID_V4_RE.test(idempotencyKey)) return { error: 'invalid_idempotency_key' }

  const returnPath = checkoutReturnPath(locale, body.page, body.section)
  if (!returnPath) return { error: 'invalid_return_page' }

  const common = { idempotencyKey, locale, returnPath }
  if (body.flow === 'plan') return { payload: { ...common, flow: 'plan', plan: body.plan } }
  if (body.flow === 'subscription') {
    const { serviceIds, config, term } = body
    return { payload: { ...common, flow: 'subscription', serviceIds, config, term } }
  }
  return { error: 'invalid_plan' }
}

type CheckoutDetails = Pick<CreateCheckoutSessionInput, 'externalReference' | 'lineItems' | 'submitMessage' | 'term'>

function subscriptionCheckout(flow: Extract<ValidPayload, { flow: 'subscription' }>): CheckoutDetails {
  const quote = packageQuote(flow.serviceIds, flow.config, flow.term, flow.locale)
  return {
    externalReference: quote.externalReference,
    lineItems: quote.items.map((item) => ({ name: item.name, unitAmount: item.amount, billing: item.billing, quantity: 1 })),
    submitMessage: quote.contract?.notice,
    term: quote.contract?.term,
  }
}

function planCheckout(flow: Extract<ValidPayload, { flow: 'plan' }>): CheckoutDetails {
  const { locale } = flow
  // The browser names the plan by its checkout reference.
  const plan = planForReference(flow.plan)
  if (!plan) throw new PricingError('invalid_plan', 'Invalid plan selection')
  return {
    externalReference: planExternalReference(plan),
    lineItems: planLineItems(locale, plan).map((item) => ({ ...item, billing: 'monthly', quantity: 1 })),
    submitMessage: planTermNotice(locale, plan.term),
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

  const { successUrl, cancelUrl } = stripeCheckoutUrls(payload.locale, payload.returnPath)
  try {
    const session = await createCheckoutSession({
      ...details,
      locale: payload.locale,
      currency: planCurrency(payload.locale),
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
