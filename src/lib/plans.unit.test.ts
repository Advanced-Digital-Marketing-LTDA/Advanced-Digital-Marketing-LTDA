import { describe, expect, it } from 'vitest'
import { LOCALES } from './locale'
import {
  ANNUAL_DISCOUNT_PERCENT,
  PLAN_SELECTIONS,
  PLAN_TIERS,
  formatPlanPrice,
  planCurrency,
  planExternalReference,
  planPrice,
  planPriceForReference,
  planTotal,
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

  it('adds the same surcharge again for a Next.js app', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'nextjs-app', tier, 'annual'))).toEqual([250, 300, 350])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'nextjs-app', tier, 'annual'))).toEqual([1450, 1740, 2030])
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'nextjs-app', tier, 'monthly'))).toEqual([500, 600, 700])
  })

  it('doubles the price month to month, so the 1-year discount is 50%', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'website', tier, 'monthly'))).toEqual([100, 200, 300])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'website', tier, 'monthly'))).toEqual([580, 1160, 1740])
    expect(ANNUAL_DISCOUNT_PERCENT).toBe(50)
  })
})

describe('planPriceForReference', () => {
  const combinations = LOCALES.flatMap((locale) => PLAN_SELECTIONS.map((selection) => ({ locale, ...selection })))

  it.each(combinations)('prices $product $tier $term features=$features in the $locale currency', ({ locale, ...selection }) => {
    expect(planPriceForReference(planExternalReference(selection), planCurrency(locale))).toBe(planTotal(locale, selection))
  })

  it('charges the new-features add-on on top of any app tier, doubled month to month', () => {
    expect(planPriceForReference('plan:app:maintenance:annual:features', 'usd')).toBe(250)
    expect(planPriceForReference('plan:nextjs-app:design:annual:features', 'usd')).toBe(450)
    expect(planPriceForReference('plan:app:maintenance:monthly:features', 'usd')).toBe(500)
    expect(planPriceForReference('plan:app:maintenance:annual:features', 'brl')).toBe(1450)
  })

  it('rejects references and currencies this server never creates', () => {
    expect(planPriceForReference('plan:website:pages:annual', 'eur')).toBeNull()
    expect(planPriceForReference('plan:website:pages:annual', null)).toBeNull()
    for (const reference of [
      '',
      'plan',
      'plan:website:pages',
      'plan:website:pages:weekly',
      'plan:website:toString:annual',
      'plan:hosting:pages:annual',
      'plan:website:pages:annual:x',
      'plan:website:pages:annual:features',
      'other:website:pages:annual',
    ]) {
      expect(planPriceForReference(reference, 'usd')).toBeNull()
    }
  })
})

describe('formatPlanPrice', () => {
  it('formats whole prices in the locale currency', () => {
    expect(formatPlanPrice('en-US', 50)).toBe('$50')
    expect(formatPlanPrice('pt-BR', 1160)).toBe('R$\u00A01.160')
  })
})
