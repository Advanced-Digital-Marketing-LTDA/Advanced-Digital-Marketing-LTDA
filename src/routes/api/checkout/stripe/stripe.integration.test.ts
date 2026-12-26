/**
 * Guards POST /api/checkout/stripe (en-US and pt-BR):
 * server-derived pricing for subscription packages and website and app plans, locale-aware
 * item names and return URLs, validation, rate limiting, and Stripe session
 * creation (mocked at the fetch boundary).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './+server'
import { resetRateLimitBuckets } from '$lib/server/rate-limit'

const sessionResponse = (overrides: Record<string, unknown> = {}) =>
  new Response(
    JSON.stringify({
      id: 'cs_test_1',
      url: 'https://checkout.stripe.com/c/pay/cs_test_1',
      ...overrides,
    }),
    { status: 200 },
  )

const requestEvent = (body: unknown) =>
  ({
    request: new Request('http://localhost/api/checkout/stripe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    getClientAddress: () => '127.0.0.1',
  }) as Parameters<typeof POST>[0]

const UUID = '00000000-0000-4000-8000-000000000000'

/** Form body of the first Stripe API call the endpoint made. */
const sentBody = () =>
  new URLSearchParams(String((vi.mocked(fetch).mock.calls[0] as unknown as [string, RequestInit])[1].body))

const validSubscription = {
  flow: 'subscription',
  email: 'customer@example.com',
  serviceIds: ['seo-content', 'conversion-tracking'],
  config: {},
  idempotencyKey: UUID,
  locale: 'en-US',
}

describe('POST /api/checkout/stripe', () => {
  beforeEach(() => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_123')
    vi.stubEnv('PUBLIC_SITE_URL', 'https://advanceddigitalmarketingltda.com')
    resetRateLimitBuckets()
    vi.stubGlobal('fetch', vi.fn(() => sessionResponse()))
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    resetRateLimitBuckets()
  })

  it('creates a subscription session with server-priced USD line items', async () => {
    const response = await POST(requestEvent(validSubscription))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1' })

    const fetchMock = vi.mocked(fetch)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.stripe.com/v1/checkout/sessions')
    const body = new URLSearchParams(String(init.body))
    expect(body.get('mode')).toBe('subscription')
    expect(body.get('client_reference_id')).toBe('seo-content+conversion-tracking')
    expect(body.get('customer_email')).toBe('customer@example.com')
    // 400 USD + 500 USD at the 5:1 reference / stored USD values.
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('40000')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('50000')
    expect(body.get('line_items[0][price_data][recurring][interval]')).toBe('month')
  })

  it.each([
    { locale: 'en-US', product: 'website', tier: 'maintenance', term: 'annual', currency: 'usd', cents: '5000' },
    { locale: 'en-US', product: 'website', tier: 'pages', term: 'monthly', currency: 'usd', cents: '20000' },
    { locale: 'pt-BR', product: 'website', tier: 'maintenance', term: 'annual', currency: 'brl', cents: '29000' },
    { locale: 'pt-BR', product: 'website', tier: 'design', term: 'monthly', currency: 'brl', cents: '174000' },
    { locale: 'en-US', product: 'app', tier: 'design', term: 'annual', currency: 'usd', cents: '25000' },
    { locale: 'pt-BR', product: 'app', tier: 'maintenance', term: 'monthly', currency: 'brl', cents: '174000' },
  ])('subscribes to $product $tier ($term) from $locale at $cents $currency cents a month', async ({ locale, product, tier, term, currency, cents }) => {
    // A browser-supplied amount must be ignored.
    const response = await POST(requestEvent({ flow: 'plan', plan: `plan:${product}:${tier}:${term}`, idempotencyKey: UUID, locale, amount: 1 }))
    expect(response.status).toBe(200)
    const body = sentBody()
    expect(body.get('mode')).toBe('subscription')
    expect(body.get('client_reference_id')).toBe(`plan:${product}:${tier}:${term}`)
    expect(body.get('line_items[0][price_data][currency]')).toBe(currency)
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe(cents)
    expect(body.get('line_items[0][price_data][recurring][interval]')).toBe('month')
    expect(body.get('custom_text[submit][message]')).toBeTruthy()
  })

  it('bills the new-features add-on as a second monthly line item', async () => {
    const plan = 'plan:app:maintenance:annual:features'
    const response = await POST(requestEvent({ flow: 'plan', plan, idempotencyKey: UUID, locale: 'pt-BR' }))
    expect(response.status).toBe(200)
    const body = sentBody()
    expect(body.get('client_reference_id')).toBe(plan)
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('87000')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('58000')
    expect(body.get('line_items[1][price_data][currency]')).toBe('brl')
    expect(body.get('line_items[1][price_data][recurring][interval]')).toBe('month')
  })

  it('sends the en-US return URLs and English item names for en-US', async () => {
    await POST(requestEvent(validSubscription))
    const body = sentBody()
    expect(body.get('success_url')).toBe('https://advanceddigitalmarketingltda.com/checkout/complete/?session_id={CHECKOUT_SESSION_ID}')
    expect(body.get('cancel_url')).toBe('https://advanceddigitalmarketingltda.com/services/')
    expect(body.get('line_items[0][price_data][product_data][name]')).toBe('SEO Content')
    expect(body.get('line_items[1][price_data][product_data][name]')).toBe('Conversion Tracking')
  })

  it('accepts pt-BR subscriptions: same USD amounts, Portuguese names and pt-BR return URLs', async () => {
    const response = await POST(requestEvent({ ...validSubscription, locale: 'pt-BR' }))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1' })
    const body = sentBody()
    expect(body.get('mode')).toBe('subscription')
    expect(body.get('client_reference_id')).toBe('seo-content+conversion-tracking')
    expect(body.get('success_url')).toBe('https://advanceddigitalmarketingltda.com/pt-br/checkout/complete/?session_id={CHECKOUT_SESSION_ID}')
    expect(body.get('cancel_url')).toBe('https://advanceddigitalmarketingltda.com/pt-br/servicos/')
    expect(body.get('line_items[0][price_data][product_data][name]')).toBe('Conteúdo SEO')
    expect(body.get('line_items[1][price_data][product_data][name]')).toBe('Rastreamento de Conversões')
    expect(body.get('line_items[0][price_data][currency]')).toBe('usd')
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('40000')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('50000')
  })

  it('rejects invalid flows, emails and idempotency keys with 400', async () => {
    const cases = [
      [{ flow: 'nope', idempotencyKey: UUID, locale: 'en-US' }, 'invalid_plan'],
      [{ ...validSubscription, email: 'nope' }, 'invalid_email'],
      [{ ...validSubscription, idempotencyKey: 'not-a-uuid' }, 'invalid_idempotency_key'],
      [{ flow: 'subscription', email: 'a@b.com', serviceIds: [], config: {}, idempotencyKey: UUID, locale: 'en-US' }, 'no_services_selected'],
      [{ flow: 'plan', plan: 'plan:hovercraft:pages:annual', idempotencyKey: UUID, locale: 'en-US' }, 'invalid_plan'],
      [{ flow: 'plan', plan: 'plan:website:pages:weekly', idempotencyKey: UUID, locale: 'en-US' }, 'invalid_plan'],
      [{ flow: 'plan', plan: { toString: 1 }, idempotencyKey: UUID, locale: 'en-US' }, 'invalid_plan'],
      [{ flow: 'plan', idempotencyKey: UUID, locale: 'en-US' }, 'invalid_plan'],
      [{ ...validSubscription, locale: 'fr-FR' }, 'invalid_locale'],
      [{ ...validSubscription, locale: 'pt-br' }, 'invalid_locale'],
      [{ ...validSubscription, locale: 'pt' }, 'invalid_locale'],
      [{ ...validSubscription, locale: undefined }, 'invalid_locale'],
    ] as const
    for (const [body, code] of cases) {
      const response = await POST(requestEvent(body))
      expect(response.status, String(code)).toBe(400)
      expect(await response.json()).toEqual({ error: code })
    }
  })

  it('returns 503 missing_credentials when STRIPE_SECRET_KEY is unset', async () => {
    vi.unstubAllEnvs()
    const response = await POST(requestEvent(validSubscription))
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ error: 'missing_credentials' })
  })

  it('maps Stripe upstream failures to stable statuses', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Response('{"error":{"message":"nope"}}', { status: 401 })))
    const response = await POST(requestEvent(validSubscription))
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: 'unauthorized' })
  })

  it('rate-limits repeated creations from the same client', async () => {
    for (let i = 0; i < 10; i += 1) {
      const ok = await POST(requestEvent(validSubscription))
      expect(ok.status).toBe(200)
    }
    const limited = await POST(requestEvent(validSubscription))
    expect(limited.status).toBe(429)
  })
})
