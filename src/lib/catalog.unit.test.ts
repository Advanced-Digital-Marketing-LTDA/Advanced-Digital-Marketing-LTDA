import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import {
  ADS_SPEND_RULE,
  BACKLINKS_PRICING,
  MAX_MONTHLY_AD_SPEND,
  CATALOG_SERVICE_IDS,
  SERVICES,
  adSpendFee,
  formatOptionPrice,
  formatPrice,
  getService,
  isServiceId,
  isSubscribable,
  monthlyPrice,
  termDiscountPercent,
} from './catalog'
import { LOCALES } from './locale'
import { packageQuote } from './server/pricing'
import { SERVICE_CONTENT, SUBSERVICE_IDS } from './services'

describe('catalog integrity', () => {
  it('defines every advertised service id in the catalog', () => {
    expect(CATALOG_SERVICE_IDS).toHaveLength(Object.keys(SERVICES).length)
    for (const id of CATALOG_SERVICE_IDS) {
      expect(SERVICES[id]).toBeDefined()
      expect(SERVICES[id].id).toBe(id)
    }
  })

  it('has unique service ids', () => {
    expect(new Set(CATALOG_SERVICE_IDS).size).toBe(CATALOG_SERVICE_IDS.length)
  })

  it('marks every service active', () => {
    for (const id of CATALOG_SERVICE_IDS) expect(SERVICES[id].active).toBe(true)
  })
})

describe('isServiceId', () => {
  it('accepts every catalog id', () => {
    for (const id of CATALOG_SERVICE_IDS) expect(isServiceId(id)).toBe(true)
  })

  it('rejects unknown, empty and non-string values', () => {
    for (const value of ['seo', 'google_ads', 'hosting', 'hosting-extra', '', 42, null, undefined, {}, ['seo-content']]) {
      expect(isServiceId(value)).toBe(false)
    }
  })
})

describe('catalog pricing (user-defined)', () => {
  it('charges less on the 1-year term than month to month for every service sold on a term', () => {
    for (const id of ['seo-content', 'geo'] as const) {
      expect(SERVICES[id].pricing).toEqual({
        kind: 'term',
        monthly: { 'en-US': { annual: 300, monthly: 600 }, 'pt-BR': { annual: 750, monthly: 1500 } },
      })
    }
    expect(SERVICES.backlinks.pricing).toEqual({
      kind: 'term',
      monthly: { 'en-US': { annual: 600, monthly: 1200 }, 'pt-BR': { annual: 1500, monthly: 3000 } },
    })
    expect(SERVICES['conversion-tracking'].pricing).toEqual({
      kind: 'term',
      monthly: { 'en-US': { annual: 100, monthly: 200 }, 'pt-BR': { annual: 250, monthly: 500 } },
    })
  })

  it('shows a 1-year discount that is true of every service sold on a term', () => {
    expect(LOCALES.map(termDiscountPercent)).toEqual([50, 50])
    for (const { pricing } of Object.values(SERVICES)) {
      if (pricing.kind !== 'term') continue
      for (const locale of LOCALES) {
        const { annual, monthly } = pricing.monthly[locale]
        expect(Math.round((1 - annual / monthly) * 100)).toBe(termDiscountPercent(locale))
      }
    }
  })

  it('prices ads services by the ad-spend rule', () => {
    expect(SERVICES['paid-search'].pricing).toEqual({ kind: 'ads-spend' })
    expect(SERVICES['meta-ads'].pricing).toEqual({ kind: 'ads-spend' })
  })

  it('marks AI automation as quote-only', () => {
    expect(SERVICES['ai-automation'].pricing).toEqual({ kind: 'quote' })
  })

  it('exposes the ad-spend rule constants', () => {
    expect(ADS_SPEND_RULE).toEqual({ rate: 0.05, minimum: { 'en-US': 100, 'pt-BR': 250 } })
  })
})

describe('adSpendFee', () => {
  it.each([
    { locale: 'en-US' as const, spend: 0, fee: 100 },
    { locale: 'en-US' as const, spend: 2000, fee: 100 },
    { locale: 'en-US' as const, spend: 2001, fee: 100.05 },
    { locale: 'en-US' as const, spend: 12345.67, fee: 617.28 },
    { locale: 'pt-BR' as const, spend: 0, fee: 250 },
    { locale: 'pt-BR' as const, spend: 5000, fee: 250 },
    { locale: 'pt-BR' as const, spend: 10000, fee: 500 },
  ])('charges $fee for a spend of $spend on $locale', ({ locale, spend, fee }) => {
    expect(adSpendFee(locale, spend)).toBe(fee)
  })

  it('never falls below the minimum, never drops as spend grows, and has at most two decimals', () => {
    const spends = fc.double({ min: 0, max: MAX_MONTHLY_AD_SPEND, noNaN: true })
    fc.assert(
      fc.property(fc.constantFrom(...LOCALES), spends, spends, (locale, a, b) => {
        const [low, high] = [Math.min(a, b), Math.max(a, b)].map((spend) => adSpendFee(locale, spend))
        expect(low).toBeGreaterThanOrEqual(ADS_SPEND_RULE.minimum[locale])
        expect(high).toBeGreaterThanOrEqual(low)
        expect(Number(low.toFixed(2))).toBe(low)
      }),
    )
  })
})

describe('monthlyPrice', () => {
  it('follows the term only for services sold on one, and the spend only for ads', () => {
    expect(monthlyPrice(BACKLINKS_PRICING, 'en-US', 'annual', 0)).toBe(600)
    expect(monthlyPrice(BACKLINKS_PRICING, 'pt-BR', 'monthly', 0)).toBe(3000)
    expect(monthlyPrice(SERVICES['conversion-tracking'].pricing as never, 'pt-BR', 'monthly', 9000)).toBe(500)
    expect(monthlyPrice({ kind: 'fixed', monthly: { 'en-US': 70, 'pt-BR': 175 } }, 'pt-BR', 'monthly', 9000)).toBe(175)
    expect(monthlyPrice(SERVICES['meta-ads'].pricing as never, 'en-US', 'monthly', 6000)).toBe(300)
  })
})

describe('isSubscribable', () => {
  it('allows active term and ads-spend services', () => {
    expect(isSubscribable(SERVICES['seo-content'])).toBe(true)
    expect(isSubscribable(SERVICES['paid-search'])).toBe(true)
  })

  it('blocks quote-only services', () => {
    expect(isSubscribable(SERVICES['ai-automation'])).toBe(false)
  })

  it('blocks inactive services', () => {
    expect(isSubscribable({ ...SERVICES.backlinks, active: false })).toBe(false)
  })
})

describe('formatPrice', () => {
  it('formats the locale currency, with cents only when the amount has them', () => {
    expect(formatPrice('pt-BR', 2650)).toBe('R$\u00A02.650')
    expect(formatPrice('pt-BR', 617.5)).toBe('R$\u00A0617,50')
    expect(formatPrice('en-US', 1000)).toBe('$1,000')
    expect(formatPrice('en-US', 617.28)).toBe('$617.28')
  })
})

describe('formatOptionPrice', () => {
  it('shows reais on pt-BR pages and dollars at the 2.5 reference rate on en-US pages', () => {
    expect(formatOptionPrice('pt-BR', 1450)).toBe('R$\u00A01.450')
    expect(formatOptionPrice('en-US', 1450)).toBe('$580')
  })
})

describe('option-card pricing stays in sync with the catalog', () => {
  it.each(
    LOCALES.flatMap((locale) => (['seo-content', 'backlinks', 'geo'] as const).map((id) => ({ locale, id }))),
  )('advertises the $id prices that $locale checkout charges', ({ locale, id }) => {
    const option = SERVICE_CONTENT[locale][id === 'geo' ? 'geo' : 'technical-seo'].options.find((item) => item.preselect === id)!
    const pricing = SERVICES[id].pricing as Exclude<(typeof SERVICES)[typeof id]['pricing'], { kind: 'quote' | 'one-time' }>
    expect(formatOptionPrice(locale, option.priceBRL!)).toBe(formatPrice(locale, monthlyPrice(pricing, locale, 'annual', 0)))
    expect(formatOptionPrice(locale, option.monthToMonthBRL!)).toBe(formatPrice(locale, monthlyPrice(pricing, locale, 'monthly', 0)))
  })

  it.each(LOCALES)('advertises on every one-time service page the price %s checkout charges', (locale) => {
    for (const service of SUBSERVICE_IDS) {
      const advertised = SERVICE_CONTENT[locale][service].options.map(({ priceBRL }) => formatOptionPrice(locale, priceBRL!))
      expect(advertised, service).toEqual([formatPrice(locale, packageQuote([service], {}, 'annual', locale).total)])
    }
  })

  it('stores the same BRL amount in both locales (no copied currency strings)', () => {
    for (const service of Object.keys(SERVICE_CONTENT['en-US']) as (keyof typeof SERVICE_CONTENT['en-US'])[]) {
      const en = SERVICE_CONTENT['en-US'][service].options
      const pt = SERVICE_CONTENT['pt-BR'][service].options
      expect(pt).toHaveLength(en.length)
      for (let i = 0; i < en.length; i++) {
        expect(pt[i].priceBRL).toBe(en[i].priceBRL)
      }
    }
  })
})

describe('getService', () => {
  it('returns the service for a known id and undefined otherwise', () => {
    expect(getService('backlinks')).toBe(SERVICES.backlinks)
    expect(getService('nope')).toBeUndefined()
  })

  it('never treats inherited Object.prototype keys as catalog services', () => {
    // 'constructor' / 'toString' exist on the SERVICES object via the
    // prototype chain — they are not CatalogServiceIds and must not resolve.
    expect(getService('constructor')).toBeUndefined()
    expect(getService('toString')).toBeUndefined()
    expect(getService('hasOwnProperty')).toBeUndefined()
  })
})
