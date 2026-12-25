import { describe, expect, it } from 'vitest'
import { SERVICES, type CatalogService, type CatalogServiceId } from '$lib/catalog'
import { PricingError, authoritativeSubscriptionTotalUSD } from './pricing'
import { computeUsdMonthlyQuote } from './stripe'

/*
 * The shared quote pipeline (`buildQuote`) is exercised through its checkout
 * caller, `computeUsdMonthlyQuote` (Stripe bills USD on both locales).
 */

const CATALOG = SERVICES as Record<CatalogServiceId, CatalogService>

/** Catalog clone with one service made inactive, for the inactive-path tests. */
function catalogWithInactive(id: CatalogServiceId): Record<CatalogServiceId, CatalogService> {
  return { ...SERVICES, [id]: { ...SERVICES[id], active: false } }
}

const ADS_SPEND = {
  'paid-search': { monthlyAdSpend: 10000 },
  'meta-ads': { monthlyAdSpend: 3000 },
}

describe('computeUsdMonthlyQuote — totals', () => {
  it('prices a single fixed service', () => {
    const quote = computeUsdMonthlyQuote(['seo-content'], {}, 'pt-BR')
    expect(quote.totalUSD).toBe(400)
    expect(quote.items).toEqual([{ id: 'seo-content', name: 'Conteúdo SEO', monthlyUSD: 400 }])
  })

  it('sums multiple fixed services', () => {
    const quote = computeUsdMonthlyQuote(['seo-content', 'backlinks', 'conversion-tracking'], {}, 'pt-BR')
    expect(quote.totalUSD).toBe(400 + 600 + 500)
    expect(quote.items.map((item) => item.id)).toEqual(['seo-content', 'backlinks', 'conversion-tracking'])
  })

  it('applies the ad-spend rule and sums everything (all services)', () => {
    const quote = computeUsdMonthlyQuote(
      ['seo-content', 'backlinks', 'conversion-tracking', 'paid-search', 'meta-ads'],
      ADS_SPEND,
      'pt-BR',
    )
    // 400 + 600 + 500 + max(10%×10000, 100) + max(10%×3000, 100)
    expect(quote.totalUSD).toBe(400 + 600 + 500 + 1000 + 300)
  })

  it('charges the US$ 100 minimum for a low ad spend', () => {
    const quote = computeUsdMonthlyQuote(['meta-ads'], { 'meta-ads': { monthlyAdSpend: 500 } }, 'pt-BR')
    expect(quote.totalUSD).toBe(100)
  })

  it('rounds the total to cent precision', () => {
    const quote = computeUsdMonthlyQuote(
      ['paid-search'],
      { 'paid-search': { monthlyAdSpend: 12345.67 } },
      'pt-BR',
    )
    expect(quote.totalUSD).toBe(1234.57)
  })

  it('charges 10% above the minimum', () => {
    const quote = computeUsdMonthlyQuote(['paid-search'], { 'paid-search': { monthlyAdSpend: 10000 } }, 'pt-BR')
    expect(quote.totalUSD).toBe(1000)
  })
})

describe('computeUsdMonthlyQuote — reason and external_reference', () => {
  it('builds a localized, human-readable reason', () => {
    const quote = computeUsdMonthlyQuote(
      ['conversion-tracking', 'seo-content'],
      {},
      'pt-BR',
    )
    expect(quote.reason).toBe('Conteúdo SEO + Rastreamento de Conversões')
  })

  it('uses English names for the en-US locale', () => {
    const quote = computeUsdMonthlyQuote(['seo-content', 'backlinks'], {}, 'en-US')
    expect(quote.reason).toBe('SEO Content + Backlinks')
  })

  it('builds a deterministic id-based external reference in catalog order', () => {
    const scrambled = computeUsdMonthlyQuote(
      ['meta-ads', 'seo-content', 'paid-search', 'conversion-tracking', 'backlinks'],
      ADS_SPEND,
      'pt-BR',
    )
    expect(scrambled.externalReference).toBe('seo-content+backlinks+conversion-tracking+paid-search+meta-ads')
    expect(scrambled.reason).toBe(
      'Conteúdo SEO + Backlinks + Rastreamento de Conversões + Gestão de Google Ads + Gestão de Meta Ads',
    )
  })
})

describe('computeUsdMonthlyQuote — validation', () => {
  it('rejects an empty selection', () => {
    expect(() => computeUsdMonthlyQuote([], {}, 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'no_services_selected' }),
    )
    expect(() => computeUsdMonthlyQuote(undefined, {}, 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'no_services_selected' }),
    )
    expect(() => computeUsdMonthlyQuote('seo-content', {}, 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'no_services_selected' }),
    )
  })

  it('rejects unknown service ids', () => {
    for (const bad of [['nope'], ['seo-content', 'backlinks-evil'], ['seo-content', 42]]) {
      expect(() => computeUsdMonthlyQuote(bad, {}, 'pt-BR')).toThrowError(
        expect.objectContaining({ code: 'invalid_service' }),
      )
    }
  })

  it('rejects inherited Object.prototype keys as service ids', () => {
    // 'toString' / 'constructor' pass a prototype-chain `in` check but are not
    // catalog services — they must fail as invalid_service, not resolve.
    for (const bad of [['toString'], ['constructor'], ['seo-content', 'hasOwnProperty']]) {
      expect(() => computeUsdMonthlyQuote(bad, {}, 'pt-BR')).toThrowError(
        expect.objectContaining({ code: 'invalid_service' }),
      )
    }
  })

  it('rejects inactive services', () => {
    const inactiveCatalog = catalogWithInactive('conversion-tracking')
    expect(() => computeUsdMonthlyQuote(['conversion-tracking'], {}, 'pt-BR', inactiveCatalog)).toThrowError(
      expect.objectContaining({ code: 'service_unavailable' }),
    )
  })

  it('rejects quote-only services', () => {
    expect(() => computeUsdMonthlyQuote(['ai-automation'], {}, 'pt-BR')).toThrowError(
      expect.objectContaining({ code: 'quote_only_service' }),
    )
    // A quote-only service alongside valid ones still fails.
    expect(() => computeUsdMonthlyQuote(['seo-content', 'ai-automation'], {}, 'pt-BR')).toThrowError(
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
      expect(() => computeUsdMonthlyQuote(['paid-search'], config, 'pt-BR')).toThrowError(
        expect.objectContaining({ code: 'invalid_ad_spend' }),
      )
    }
  })

  it('ignores configuration for services that are not selected', () => {
    const quote = computeUsdMonthlyQuote(['seo-content'], { 'paid-search': { monthlyAdSpend: -5 } }, 'pt-BR')
    expect(quote.totalUSD).toBe(400)
  })

  it('accepts zero ad spend (minimum fee applies)', () => {
    const quote = computeUsdMonthlyQuote(['meta-ads'], { 'meta-ads': { monthlyAdSpend: 0 } }, 'pt-BR')
    expect(quote.totalUSD).toBe(100)
  })

  it('throws PricingError instances with machine-readable codes', () => {
    try {
      computeUsdMonthlyQuote(['nope'], {}, 'pt-BR')
      expect.unreachable('should have thrown')
    } catch (error) {
      expect(error).toBeInstanceOf(PricingError)
      expect((error as PricingError).code).toBe('invalid_service')
    }
  })
})

describe('authoritativeSubscriptionTotalUSD — checkout binding', () => {
  it('returns the exact monthly total for fixed-price packages', () => {
    expect(authoritativeSubscriptionTotalUSD('seo-content')).toBe(400)
    expect(authoritativeSubscriptionTotalUSD('seo-content+backlinks')).toBe(1000)
    expect(authoritativeSubscriptionTotalUSD('seo-content+backlinks+conversion-tracking')).toBe(1500)
  })

  it('returns the ad-spend floor for ads-spend packages', () => {
    // The recorded amount can be higher (fee tracks the customer's spend);
    // the floor is the minimum fee the server can ever create.
    expect(authoritativeSubscriptionTotalUSD('paid-search')).toBe(100)
    expect(authoritativeSubscriptionTotalUSD('meta-ads')).toBe(100)
    expect(authoritativeSubscriptionTotalUSD('seo-content+paid-search')).toBe(500)
  })

  it('rejects references this server never creates', () => {
    for (const reference of [
      '',
      'unknown-service',
      'ai-automation', // quote-only — never subscribable
      'seo-content+seo-content', // duplicated id
      'backlinks+seo-content', // out of catalog order
      'paid-search+seo-content', // out of catalog order
      'constructor', // inherited Object.prototype key
    ]) {
      expect(authoritativeSubscriptionTotalUSD(reference)).toBeNull()
    }
  })
})

