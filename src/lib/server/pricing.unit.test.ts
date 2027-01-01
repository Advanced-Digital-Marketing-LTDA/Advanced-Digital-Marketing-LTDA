import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { CATALOG_SERVICE_IDS, MAX_MONTHLY_AD_SPEND, SERVICES, type CatalogService, type CatalogServiceId } from '$lib/catalog'
import { LOCALES } from '$lib/locale'
import { PLAN_TERMS, withEarlyCancel } from '$lib/plans'
import { PricingError, matchesExpected, packageQuote, packageTotalForReference } from './pricing'

/** Catalog clone with one service made inactive, for the inactive-path tests. */
function catalogWithInactive(id: CatalogServiceId): Record<CatalogServiceId, CatalogService> {
  return { ...SERVICES, [id]: { ...SERVICES[id], active: false } }
}

const ADS_SPEND = {
  'paid-search': { monthlyAdSpend: 10000 },
  'meta-ads': { monthlyAdSpend: 3000 },
}

describe('packageQuote — totals', () => {
  it.each([
    { locale: 'en-US' as const, term: 'annual', total: 300 },
    { locale: 'en-US' as const, term: 'monthly', total: 600 },
    { locale: 'pt-BR' as const, term: 'annual', total: 750 },
    { locale: 'pt-BR' as const, term: 'monthly', total: 1500 },
  ])('prices Technical SEO, GEO, Social Media Management and CRM Management on $locale ($term) at $total each', ({ locale, term, total }) => {
    for (const id of ['seo-content', 'geo', 'social-media-management', 'crm-management']) {
      expect(packageQuote([id], {}, term, locale)).toMatchObject({ total, items: [{ id, amount: total }] })
    }
  })

  it.each([
    { locale: 'en-US' as const, term: 'annual', total: 600 },
    { locale: 'en-US' as const, term: 'monthly', total: 1200 },
    { locale: 'pt-BR' as const, term: 'annual', total: 1500 },
    { locale: 'pt-BR' as const, term: 'monthly', total: 3000 },
  ])('prices Backlinks on $locale ($term) at $total', ({ locale, term, total }) => {
    expect(packageQuote(['backlinks'], {}, term, locale)).toMatchObject({ total, items: [{ amount: total }] })
  })

  it.each([
    { locale: 'en-US' as const, term: 'annual', total: 100 },
    { locale: 'en-US' as const, term: 'monthly', total: 200 },
    { locale: 'pt-BR' as const, term: 'annual', total: 250 },
    { locale: 'pt-BR' as const, term: 'monthly', total: 500 },
  ])('prices Conversion Tracking on $locale ($term) at $total', ({ locale, term, total }) => {
    expect(packageQuote(['conversion-tracking'], {}, term, locale)).toMatchObject({ total, items: [{ amount: total }] })
  })

  it.each([
    // 300 × 4 + 600 + 100 + max(5% of 10000, 100) + max(5% of 3000, 100)
    { locale: 'en-US' as const, total: 300 * 4 + 600 + 100 + 500 + 150 },
    // 750 × 4 + 1500 + 250 + max(5% of 10000, 250) + max(5% of 3000, 250)
    { locale: 'pt-BR' as const, total: 750 * 4 + 1500 + 250 + 500 + 250 },
  ])('sums every service on $locale', ({ locale, total }) => {
    const quote = packageQuote(['seo-content', 'backlinks', 'geo', 'conversion-tracking', 'paid-search', 'meta-ads', 'social-media-management', 'crm-management'], ADS_SPEND, 'annual', locale)
    expect(quote.total).toBe(total)
  })

  it('rounds an ads fee to cents', () => {
    expect(packageQuote(['paid-search'], { 'paid-search': { monthlyAdSpend: 12345.67 } }, 'annual', 'en-US').total).toBe(617.28)
  })
})

describe('packageQuote — one-time services', () => {
  const isOneTime = (id: CatalogServiceId) => SERVICES[id].pricing.kind === 'one-time'
  const sellable = CATALOG_SERVICE_IDS.filter((id) => SERVICES[id].pricing.kind !== 'quote')
  const once = fc.constantFrom(...sellable.filter(isOneTime))
  const monthly = fc.uniqueArray(fc.constantFrom(...sellable.filter((id) => !isOneTime(id))))
  const terms = fc.constantFrom(...PLAN_TERMS)
  const locales = fc.constantFrom(...LOCALES)
  const spend = fc.integer({ min: 0, max: MAX_MONTHLY_AD_SPEND })
  const quote = (ids: CatalogServiceId[], monthlyAdSpend: number, term: string, locale: (typeof LOCALES)[number]) =>
    packageQuote(ids, Object.fromEntries(ids.map((id) => [id, { monthlyAdSpend }])), term, locale)

  it('costs the same on every term, alone or in any package, and is charged once', () => {
    fc.assert(
      fc.property(once, monthly, spend, terms, terms, locales, (id, others, adSpend, term, otherTerm, locale) => {
        const alone = quote([id], adSpend, term, locale)
        const line = quote([...others, id], adSpend, otherTerm, locale).items.find((item) => item.id === id)
        expect(line).toEqual(alone.items[0])
        expect(line?.billing).toBe('one-time')
        expect(alone.contract).toBeUndefined()
      }),
    )
  })

  it('adds only its own price to a package and leaves the monthly services as they were', () => {
    fc.assert(
      fc.property(once, monthly.filter((ids) => ids.length > 0), spend, terms, locales, (id, others, adSpend, term, locale) => {
        const without = quote(others, adSpend, term, locale)
        const together = quote([id, ...others], adSpend, term, locale)
        expect(together.items.filter((item) => item.id !== id)).toEqual(without.items)
        expect(without.items.every((item) => item.billing === 'monthly')).toBe(true)
        expect(together.total - without.total).toBeCloseTo(quote([id], adSpend, term, locale).total, 2)
        expect(together.contract).toEqual(without.contract)
      }),
    )
  })
})

describe('packageQuote — reference and contract term', () => {
  it('builds a deterministic reference in catalog order, with the term on the services sold on one', () => {
    const scrambled = packageQuote(['meta-ads', 'seo-content', 'paid-search', 'backlinks', 'seo-content'], ADS_SPEND, 'monthly', 'pt-BR')
    expect(scrambled.externalReference).toBe('package:seo-content:monthly+backlinks:monthly+paid-search+meta-ads')
    expect(scrambled.items.map((item) => item.id)).toEqual(['seo-content', 'backlinks', 'paid-search', 'meta-ads'])
  })

  it('states the term only for the services sold on one', () => {
    const { contract } = packageQuote(['backlinks', 'conversion-tracking', 'paid-search'], ADS_SPEND, 'annual', 'en-US')
    expect(contract?.term).toBe('annual')
    expect(contract?.notice).toContain('Backlinks')
    expect(contract?.notice).toContain('Conversion Tracking')
    expect(contract?.notice).not.toContain('Google Ads')
    // Only the 1-year term carries the early-cancellation rule to Stripe's page.
    const rule = withEarlyCancel('en-US', 'annual', '')
    expect(contract?.notice).toContain(rule)
    expect(packageQuote(['backlinks'], {}, 'monthly', 'en-US').contract?.notice).not.toContain(rule)
    expect(packageQuote(['paid-search'], ADS_SPEND, 'annual', 'en-US').contract).toBeUndefined()
  })

  it('rejects a term the site does not sell', () => {
    for (const term of [undefined, '', 'weekly', 'toString', 1, {}]) {
      expect(() => packageQuote(['seo-content'], {}, term, 'en-US')).toThrowError(expect.objectContaining({ code: 'invalid_term' }))
    }
  })
})

describe('packageQuote — validation', () => {
  it('rejects an empty selection', () => {
    expect(() => packageQuote([], {}, 'annual', 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'no_services_selected' }),
    )
    expect(() => packageQuote(undefined, {}, 'annual', 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'no_services_selected' }),
    )
    expect(() => packageQuote('seo-content', {}, 'annual', 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'no_services_selected' }),
    )
  })

  it('rejects unknown service ids', () => {
    for (const bad of [['nope'], ['seo-content', 'backlinks-evil'], ['seo-content', 42]]) {
      expect(() => packageQuote(bad, {}, 'annual', 'pt-BR')).toThrowError(
        expect.objectContaining({ code: 'invalid_service' }),
      )
    }
  })

  it('rejects inherited Object.prototype keys as service ids', () => {
    // 'toString' / 'constructor' pass a prototype-chain `in` check but are not
    // catalog services — they must fail as invalid_service, not resolve.
    for (const bad of [['toString'], ['constructor'], ['seo-content', 'hasOwnProperty']]) {
      expect(() => packageQuote(bad, {}, 'annual', 'pt-BR')).toThrowError(
        expect.objectContaining({ code: 'invalid_service' }),
      )
    }
  })

  it('rejects inactive services', () => {
    const inactiveCatalog = catalogWithInactive('conversion-tracking')
    expect(() => packageQuote(['conversion-tracking'], {}, 'annual', 'pt-BR', inactiveCatalog)).toThrowError(
      expect.objectContaining({ code: 'service_unavailable' }),
    )
  })

  it('rejects quote-only services', () => {
    expect(() => packageQuote(['ai-automation'], {}, 'annual', 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'quote_only_service' }),
    )
    // A quote-only service alongside valid ones still fails.
    expect(() => packageQuote(['seo-content', 'ai-automation'], {}, 'annual', 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'quote_only_service' }),
    )
  })

  it('rejects invalid ad-spend configuration for selected ads services', () => {
    const badConfigs: unknown[] = [
      {}, // missing spend
      { 'paid-search': {} },
      { 'paid-search': { monthlyAdSpend: undefined } },
      { 'paid-search': { monthlyAdSpend: -1 } },
      { 'paid-search': { monthlyAdSpend: '10000' } },
      { 'paid-search': { monthlyAdSpend: NaN } },
      { 'paid-search': { monthlyAdSpend: Infinity } },
      { 'paid-search': { monthlyAdSpend: 1_000_001 } },
    ]
    for (const config of badConfigs) {
      expect(() => packageQuote(['paid-search'], config, 'annual', 'pt-BR')).toThrowError(
        expect.objectContaining({ code: 'invalid_ad_spend' }),
      )
    }
  })

  it('ignores configuration for services that are not selected', () => {
    const quote = packageQuote(['seo-content'], { 'paid-search': { monthlyAdSpend: -5 } }, 'annual', 'pt-BR')
    expect(quote.total).toBe(750)
  })

  it('accepts zero ad spend (minimum fee applies)', () => {
    const quote = packageQuote(['meta-ads'], { 'meta-ads': { monthlyAdSpend: 0 } }, 'annual', 'pt-BR')
    expect(quote.total).toBe(250)
  })

  it('throws PricingError instances with machine-readable codes', () => {
    try {
      packageQuote(['nope'], {}, 'annual', 'pt-BR')
      expect.unreachable('should have thrown')
    } catch (error) {
      expect(error).toBeInstanceOf(PricingError)
      expect((error as PricingError).code).toBe('invalid_service')
    }
  })
})

describe('packageTotalForReference — checkout binding', () => {
  const sellable = CATALOG_SERVICE_IDS.filter((id) => SERVICES[id].pricing.kind !== 'quote')
  const adsIds = ['paid-search', 'meta-ads'] as const

  it('recognizes every checkout packageQuote opens', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.constantFrom(...sellable), { minLength: 1 }),
        fc.constantFrom(...PLAN_TERMS),
        fc.constantFrom(...LOCALES),
        fc.integer({ min: 0, max: MAX_MONTHLY_AD_SPEND }),
        (ids, term, locale, monthlyAdSpend) => {
          const config = Object.fromEntries(adsIds.map((id) => [id, { monthlyAdSpend }]))
          const quote = packageQuote(ids, config, term, locale)
          const expected = packageTotalForReference(quote.externalReference, locale)
          expect(expected).not.toBeNull()
          expect(expected!.isFloor).toBe(adsIds.some((id) => ids.includes(id)))
          expect(matchesExpected(expected!, quote.total)).toBe(true)
        },
      ),
    )
  })

  it('accepts only the exact amount unless an ads fee can raise it', () => {
    expect(matchesExpected({ amount: 300, isFloor: false }, 301)).toBe(false)
    expect(matchesExpected({ amount: 100, isFloor: true }, 101)).toBe(true)
    expect(matchesExpected({ amount: 100, isFloor: true }, 99)).toBe(false)
  })

  it.each([
    '',
    'package:',
    'package:unknown-service',
    'package:ai-automation',
    'seo-content:annual',
    'package:seo-content',
    'package:seo-content:weekly',
    'package:conversion-tracking',
    'package:paid-search:annual',
    'package:seo-content:annual+backlinks:monthly',
    'package:seo-content:annual+seo-content:annual',
    'package:backlinks:annual+seo-content:annual',
    'package:constructor',
  ])('rejects %o, which this server never creates', (reference) => {
    expect(packageTotalForReference(reference, 'en-US')).toBeNull()
  })
})
