import { describe, expect, it } from 'vitest'
import { LOCALES } from './locale'
import {
  ANNUAL_DISCOUNT_PERCENT,
  PLAN_TIERS,
  PLAN_CURRENCY,
  PLAN_PRODUCTS,
  PLAN_TERMS,
  formatPlanPrice,
  isPlanProduct,
  isPlanTier,
  isPlanTerm,
  planExternalReference,
  planPrice,
  planPriceForReference,
} from './plans'

describe('planPrice (user-defined)', () => {
  it('charges the agreed prices on the 1-year term', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'website', tier, 'annual'))).toEqual([50, 100, 150])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'website', tier, 'annual'))).toEqual([290, 580, 870])
  })

  it('adds the flat app surcharge to every tier, before the month-to-month doubling', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'app', tier, 'annual'))).toEqual([150, 200, 250])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'app', tier, 'annual'))).toEqual([870, 1160, 1450])
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'app', tier, 'monthly'))).toEqual([300, 400, 500])
  })

  it('doubles the price month to month, so the 1-year discount is 50%', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'website', tier, 'monthly'))).toEqual([100, 200, 300])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'website', tier, 'monthly'))).toEqual([580, 1160, 1740])
    expect(ANNUAL_DISCOUNT_PERCENT).toBe(50)
  })
})

describe('planPriceForReference', () => {
  it('resolves every reference the server creates to the price it charges', () => {
    for (const locale of LOCALES) {
      for (const product of PLAN_PRODUCTS) {
        for (const tier of PLAN_TIERS) {
          for (const term of PLAN_TERMS) {
            expect(planPriceForReference(planExternalReference(product, tier, term), PLAN_CURRENCY[locale])).toBe(
              planPrice(locale, product, tier, term),
            )
          }
        }
      }
    }
  })

  it('rejects references and currencies this server never creates', () => {
    expect(planPriceForReference('plan:website:pages:annual', 'eur')).toBeNull()
    for (const reference of [
      '',
      'plan',
      'plan:website:pages',
      'plan:website:pages:weekly',
      'plan:website:toString:annual',
      'plan:hosting:pages:annual',
      'plan:website:pages:annual:x',
      'other:website:pages:annual',
    ]) {
      expect(planPriceForReference(reference, 'usd')).toBeNull()
    }
  })
})

describe('plan guards and formatting', () => {
  it('accepts only known products, tiers and terms', () => {
    for (const product of PLAN_PRODUCTS) expect(isPlanProduct(product)).toBe(true)
    for (const tier of PLAN_TIERS) expect(isPlanTier(tier)).toBe(true)
    for (const term of PLAN_TERMS) expect(isPlanTerm(term)).toBe(true)
    for (const value of ['premium', '', 42, null, undefined]) {
      expect(isPlanProduct(value)).toBe(false)
      expect(isPlanTier(value)).toBe(false)
      expect(isPlanTerm(value)).toBe(false)
    }
  })

  it('formats whole prices in the locale currency', () => {
    expect(formatPlanPrice('en-US', 50)).toBe('$50')
    expect(formatPlanPrice('pt-BR', 1160)).toBe('R$\u00A01.160')
  })
})
