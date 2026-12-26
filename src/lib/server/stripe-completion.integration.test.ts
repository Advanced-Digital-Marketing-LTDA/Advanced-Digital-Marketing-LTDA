/**
 * Guards both Stripe return pages — en-US (src/routes/checkout/complete/) and
 * pt-BR (src/routes/pt-br/checkout/complete/), which share
 * src/lib/server/stripe-completion.ts: live session verification before any
 * success claim, malformed-id rejection, per-IP rate limiting, and truthful
 * unconfirmed states. Every case runs against each route's own `load`, so the
 * two locales cannot drift apart.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StripeCompletionState } from './stripe-completion'
import { load as englishLoad } from '../../routes/checkout/complete/+page.server'
import { load as portugueseLoad } from '../../routes/pt-br/checkout/complete/+page.server'
import { getCheckoutSession, StripeError } from '$lib/server/stripe'
import { resetRateLimitBuckets } from '$lib/server/rate-limit'

vi.mock('$lib/server/stripe', async (importOriginal) => {
  const actual = await importOriginal<typeof import('$lib/server/stripe')>()
  return { ...actual, getCheckoutSession: vi.fn() }
})

const mockGetSession = vi.mocked(getCheckoutSession)

const ROUTES = [
  { locale: 'en-US', path: '/checkout/complete/', routeLoad: englishLoad },
  { locale: 'pt-BR', path: '/pt-br/checkout/complete/', routeLoad: portugueseLoad },
] as const

const paidSession = {
  id: 'cs_test_1',
  status: 'complete',
  paymentStatus: 'paid',
  customerEmail: 'customer@example.com',
  amountTotal: 900,
  currency: 'usd',
  clientReferenceId: 'seo-content+conversion-tracking',
}

/** One session per line: "<client_reference_id> <amount> <currency>". */
function sessionPatches(table: string) {
  return table.trim().split('\n').map((line) => {
    const [clientReferenceId, amount, currency] = line.trim().split(' ')
    return { clientReferenceId, amountTotal: Number(amount), currency }
  })
}

describe.each(ROUTES)('$path (Stripe, $locale) load', ({ path, routeLoad }) => {
  const loadArgs = (query: string, ip = '203.0.113.9') => ({
    url: new URL(`https://example.com${path}${query}`),
    request: new Request(`https://example.com${path}${query}`),
    getClientAddress: (): string => ip,
    setHeaders: () => undefined,
  })
  const load = (args: ReturnType<typeof loadArgs>) => routeLoad(args as never) as Promise<StripeCompletionState>

  beforeEach(() => {
    mockGetSession.mockReset()
    resetRateLimitBuckets()
  })

  afterEach(() => vi.unstubAllEnvs())

  it('reports missing when there is no session_id', async () => {
    expect(await load(loadArgs(''))).toEqual({ state: 'missing' })
    expect(mockGetSession).not.toHaveBeenCalled()
  })

  it('confirms only a paid session and surfaces the verified amount', async () => {
    mockGetSession.mockResolvedValue(paidSession)
    expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({
      state: 'confirmed',
      sessionId: 'cs_test_1',
      amountTotal: 900,
      clientReferenceId: 'seo-content+conversion-tracking',
    })
  })

  it('confirms every server-created catalog package and plan', async () => {
    // Rows without the "package:" prefix, and the plans at 290, 870 and 1740
    // reais, were opened before the December 2026 prices and paid after. So were
    // the packages with Backlinks at 600 dollars month to month and 750 reais a year.
    const combos = sessionPatches(`
      package:seo-content:annual 300 usd
      package:seo-content:monthly+backlinks:monthly 1800 usd
      package:seo-content:monthly+backlinks:monthly 1200 usd
      package:backlinks:annual 1500 brl
      package:backlinks:annual 750 brl
      package:geo:annual+conversion-tracking:annual 1000 brl
      package:conversion-tracking:monthly 200 usd
      package:paid-search 100 usd
      package:paid-search 612.5 brl
      plan:website:maintenance:annual 125 brl
      plan:nextjs-app:design:monthly:features 2250 brl
      seo-content 400 usd
      backlinks 600 usd
      plan:website:maintenance:annual 50 usd
      plan:website:design:monthly 300 usd
      plan:website:maintenance:annual 290 brl
      plan:website:design:monthly 1740 brl
      plan:app:maintenance:annual 150 usd
      plan:nextjs-app:maintenance:annual 250 usd
      website-build:website:new 750 usd
      website-build:website:migration 1500 usd
      website-build:ecommerce:new 1500 usd
      website-build:ecommerce:migration 3000 usd
      hosting 60 usd
      seo-content+hosting 460 usd
      hosting+paid-search 260 usd
      plan:app:maintenance:annual 870 brl
      paid-search 100 usd
      seo-content+meta-ads 500 usd
    `)
    for (const patch of combos) {
      resetRateLimitBuckets()
      mockGetSession.mockResolvedValue({ ...paidSession, ...patch })
      expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({
        state: 'confirmed',
        sessionId: 'cs_test_1',
        amountTotal: patch.amountTotal,
        clientReferenceId: patch.clientReferenceId,
      })
    }
  })

  it('never claims success for a paid session not bound to a server-created checkout', async () => {
    // Binding rule: a wrong client_reference_id, amount or currency must
    // render the loud error state, never the success.
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    try {
      const mismatches = [
        { clientReferenceId: null, amountTotal: 900, currency: 'usd' },
        ...sessionPatches(`
          unrelated:product:1 900 usd
          seo-content+conversion-tracking 899 usd
          seo-content+conversion-tracking 900 brl
          plan:website:maintenance:annual 49 usd
          plan:nextjs-app:maintenance:annual 150 usd
          plan:app:maintenance:annual:features 150 usd
          plan:app:maintenance:annual:features 250 usd
          plan:nextjs-app:maintenance:monthly:features 1750 brl
          plan:app:maintenance:annual 250 usd
          website-build:website:new 749 usd
          website-build:website:new 750 brl
          hosting 59 usd
          hosting+hosting 120 usd
          hosting+nope 60 usd
          plan:website:maintenance:annual 50 brl
          plan:website:maintenance:annual 290 usd
          seo-content+seo-content 800 usd
          backlinks+seo-content 1000 usd
          paid-search 99 usd
          package:seo-content:annual 400 usd
          package:backlinks:annual 599 usd
          package:backlinks:annual 300 brl
          package:seo-content:annual 300 brl
          package:conversion-tracking:annual 500 usd
          package:conversion-tracking 100 usd
          package:conversion-tracking 500 usd
          package:geo:monthly 400 usd
          package:meta-ads 249.99 brl
          package:hosting 60 usd
          plan:website:maintenance:annual 126 brl
          unknown-service 900 usd
        `),
      ]
      for (const patch of mismatches) {
        resetRateLimitBuckets()
        mockGetSession.mockResolvedValue({ ...paidSession, ...patch })
        expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({ state: 'error' })
      }
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('does not match a server-created checkout'))
    } finally {
      warnSpy.mockRestore()
    }
  })

  it('reports pending while the session is open', async () => {
    mockGetSession.mockResolvedValue({ ...paidSession, status: 'open', paymentStatus: 'unpaid' })
    expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({
      state: 'payment_pending',
      sessionId: 'cs_test_1',
    })
  })

  it('never labels a pending session for another product as this site’s checkout', async () => {
    // The pending branch applies the same binding rule as the paid branch: an
    // open/processing session with a wrong client_reference_id, amount or
    // currency must render the error state, not "your payment is being
    // processed" for a checkout this server never created.
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    try {
      const mismatches = [
        { clientReferenceId: 'unrelated:product:1', amountTotal: 900, currency: 'usd' },
        { clientReferenceId: 'seo-content+conversion-tracking', amountTotal: 899, currency: 'usd' },
        { clientReferenceId: 'seo-content+conversion-tracking', amountTotal: 900, currency: 'brl' },
        { clientReferenceId: null, amountTotal: 900, currency: 'usd' },
        { clientReferenceId: 'plan:website:maintenance:annual', amountTotal: 49, currency: 'usd' },
        { clientReferenceId: 'plan:nextjs-app:maintenance:annual', amountTotal: 150, currency: 'usd' },
        { clientReferenceId: 'website-build:website:new', amountTotal: 749, currency: 'usd' },
        { clientReferenceId: 'website-build:website:new', amountTotal: 750, currency: 'brl' },
        { clientReferenceId: 'hosting', amountTotal: 59, currency: 'usd' },
        { clientReferenceId: 'hosting+hosting', amountTotal: 120, currency: 'usd' },
        { clientReferenceId: 'hosting+nope', amountTotal: 60, currency: 'usd' },
        { clientReferenceId: 'plan:website:maintenance:annual', amountTotal: 50, currency: 'brl' },
        { clientReferenceId: 'plan:website:maintenance:annual', amountTotal: 290, currency: 'usd' },
      ]
      for (const patch of mismatches) {
        resetRateLimitBuckets()
        mockGetSession.mockResolvedValue({ ...paidSession, status: 'open', paymentStatus: 'unpaid', ...patch })
        expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({ state: 'error' })
      }
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('refusing pending claim'))
    } finally {
      warnSpy.mockRestore()
    }
  })

  it('reports unconfirmed for a complete-but-unpaid session (never claims success)', async () => {
    mockGetSession.mockResolvedValue({ ...paidSession, status: 'complete', paymentStatus: 'unpaid' })
    expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({
      state: 'payment_unconfirmed',
      sessionId: 'cs_test_1',
    })
  })

  it('rejects malformed session ids without touching the API', async () => {
    expect(await load(loadArgs('?session_id=<script>'))).toEqual({ state: 'error' })
    expect(mockGetSession).not.toHaveBeenCalled()
  })

  it('maps API failures to the error state loudly', async () => {
    mockGetSession.mockRejectedValue(new StripeError('api_error', 'boom'))
    expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({ state: 'error' })
  })

  it('reports error when the session does not exist', async () => {
    mockGetSession.mockResolvedValue(undefined)
    expect(await load(loadArgs('?session_id=cs_missing'))).toEqual({ state: 'error' })
  })

  it('marks every result private and uncacheable for the CDN', async () => {
    mockGetSession.mockResolvedValue(paidSession)
    for (const query of ['', '?session_id=cs_test_1']) {
      const headers: Record<string, string>[] = []
      await routeLoad({ ...loadArgs(query), setHeaders: (value: Record<string, string>) => headers.push(value) } as never)
      expect(headers).toEqual([{ 'Cache-Control': 'private, no-store' }])
    }
  })

  it('rate-limits verification per client', async () => {
    mockGetSession.mockResolvedValue(paidSession)
    for (let i = 0; i < 10; i += 1) {
      expect((await load(loadArgs('?session_id=cs_test_1'))).state).toBe('confirmed')
    }
    expect(await load(loadArgs('?session_id=cs_test_1'))).toEqual({ state: 'rate_limited' })
  })
})
