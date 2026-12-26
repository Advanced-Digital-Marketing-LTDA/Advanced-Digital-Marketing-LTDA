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
  serviceIds: ['seo-content', 'conversion-tracking'],
  config: {},
  term: 'annual',
  idempotencyKey: UUID,
  locale: 'en-US',
  page: '/services/',
  section: 'subscribe',
}

/** Page and section a plan checkout starts from. */
const PLAN_ORIGIN = {
  'en-US': { page: '/services/web-development/', section: 'builds' },
  'pt-BR': { page: '/pt-br/servicos/web-development/', section: 'builds' },
} as const
const planRequest = (locale: 'en-US' | 'pt-BR', plan: unknown) => ({ flow: 'plan', plan, idempotencyKey: UUID, locale, ...PLAN_ORIGIN[locale] })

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
    expect(body.get('client_reference_id')).toBe('package:seo-content:annual+conversion-tracking')
    expect(body.get('locale')).toBe('en')
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('30000')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('50000')
    expect(body.get('custom_text[submit][message]')).toBeTruthy()
    expect(body.get('line_items[0][price_data][recurring][interval]')).toBe('month')
  })

  it.each([
    { locale: 'en-US', product: 'website', tier: 'maintenance', term: 'annual', currency: 'usd', cents: '5000' },
    { locale: 'en-US', product: 'website', tier: 'pages', term: 'monthly', currency: 'usd', cents: '20000' },
    { locale: 'pt-BR', product: 'website', tier: 'maintenance', term: 'annual', currency: 'brl', cents: '12500' },
    { locale: 'pt-BR', product: 'website', tier: 'design', term: 'monthly', currency: 'brl', cents: '75000' },
    { locale: 'en-US', product: 'app', tier: 'design', term: 'annual', currency: 'usd', cents: '25000' },
    { locale: 'pt-BR', product: 'app', tier: 'maintenance', term: 'monthly', currency: 'brl', cents: '75000' },
  ] as const)('subscribes to $product $tier ($term) from $locale at $cents $currency cents a month', async ({ locale, product, tier, term, currency, cents }) => {
    // A browser-supplied amount must be ignored.
    const response = await POST(requestEvent({ ...planRequest(locale, `plan:${product}:${tier}:${term}`), amount: 1 }))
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
    const response = await POST(requestEvent(planRequest('pt-BR', plan)))
    expect(response.status).toBe(200)
    const body = sentBody()
    expect(body.get('client_reference_id')).toBe(plan)
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('37500')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('25000')
    expect(body.get('line_items[1][price_data][currency]')).toBe('brl')
    expect(body.get('line_items[1][price_data][recurring][interval]')).toBe('month')
  })

  it('sends the en-US return URLs and English item names for en-US', async () => {
    await POST(requestEvent(validSubscription))
    const body = sentBody()
    expect(body.get('success_url')).toBe('https://advanceddigitalmarketingltda.com/checkout/complete/?session_id={CHECKOUT_SESSION_ID}')
    expect(body.get('cancel_url')).toBe('https://advanceddigitalmarketingltda.com/services/#subscribe')
    expect(body.get('line_items[0][price_data][product_data][name]')).toContain('SEO Content')
    expect(body.get('line_items[1][price_data][product_data][name]')).toBe('Conversion Tracking')
  })

  it('charges the chosen term and the fee on the ad spend sent', async () => {
    const response = await POST(
      requestEvent({
        ...validSubscription,
        serviceIds: ['seo-content', 'paid-search'],
        config: { 'paid-search': { monthlyAdSpend: 12345.67 } },
        term: 'monthly',
      }),
    )
    expect(response.status).toBe(200)
    const body = sentBody()
    expect(body.get('client_reference_id')).toBe('package:seo-content:monthly+paid-search')
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('40000')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('61728')
  })

  it('charges pt-BR subscriptions in reais, with Portuguese names and pt-BR return URLs', async () => {
    const response = await POST(requestEvent({ ...validSubscription, locale: 'pt-BR', page: '/pt-br/servicos/technical-seo/' }))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1' })
    const body = sentBody()
    expect(body.get('mode')).toBe('subscription')
    expect(body.get('client_reference_id')).toBe('package:seo-content:annual+conversion-tracking')
    expect(body.get('locale')).toBe('pt-BR')
    expect(body.get('success_url')).toBe('https://advanceddigitalmarketingltda.com/pt-br/checkout/complete/?session_id={CHECKOUT_SESSION_ID}')
    expect(body.get('cancel_url')).toBe('https://advanceddigitalmarketingltda.com/pt-br/servicos/technical-seo/#subscribe')
    expect(body.get('line_items[0][price_data][product_data][name]')).toContain('Conteúdo SEO')
    expect(body.get('line_items[1][price_data][product_data][name]')).toBe('Rastreamento de Conversões')
    expect(body.get('line_items[0][price_data][currency]')).toBe('brl')
    expect(body.get('line_items[0][price_data][unit_amount]')).toBe('75000')
    expect(body.get('line_items[1][price_data][unit_amount]')).toBe('125000')
  })

  it('rejects invalid flows, terms, return pages and idempotency keys with 400', async () => {
    const cases = [
      [{ ...validSubscription, flow: 'nope' }, 'invalid_plan'],
      [{ ...validSubscription, term: 'weekly' }, 'invalid_term'],
      [{ ...validSubscription, term: undefined }, 'invalid_term'],
      [{ ...validSubscription, page: undefined }, 'invalid_return_page'],
      [{ ...validSubscription, page: 'https://evil.example.com/' }, 'invalid_return_page'],
      [{ ...validSubscription, page: '/pt-br/servicos/' }, 'invalid_return_page'],
      [{ ...validSubscription, section: 'faq' }, 'invalid_return_page'],
      [{ ...validSubscription, idempotencyKey: 'not-a-uuid' }, 'invalid_idempotency_key'],
      [{ ...validSubscription, serviceIds: [] }, 'no_services_selected'],
      [planRequest('en-US', 'plan:hovercraft:pages:annual'), 'invalid_plan'],
      [planRequest('en-US', 'plan:website:pages:weekly'), 'invalid_plan'],
      [planRequest('en-US', { toString: 1 }), 'invalid_plan'],
      [planRequest('en-US', undefined), 'invalid_plan'],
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
