import { describe, expect, it } from 'vitest'
import { LOCALES } from './locale'
import {
  ANNUAL_DISCOUNT_PERCENT,
  PLAN_PRODUCTS,
  PLAN_SELECTIONS,
  PLAN_TIERS,
  formatPlanPrice,
  planCurrency,
  planExternalReference,
  planPrice,
  planPriceForReference,
  planSelection,
  planTotal,
} from './plans'

describe('planPrice (user-defined)', () => {
  it('charges the agreed prices on the 1-year term', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'website', tier, 'annual'))).toEqual([50, 100, 150])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'website', tier, 'annual'))).toEqual([125, 250, 375])
  })

  it('adds the flat app surcharge to every tier, before the month-to-month doubling', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'app', tier, 'annual'))).toEqual([150, 200, 250])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'app', tier, 'annual'))).toEqual([375, 500, 625])
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'app', tier, 'monthly'))).toEqual([300, 400, 500])
  })

  it('adds the same surcharge again for a Next.js app', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'nextjs-app', tier, 'annual'))).toEqual([250, 300, 350])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'nextjs-app', tier, 'annual'))).toEqual([625, 750, 875])
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'nextjs-app', tier, 'monthly'))).toEqual([500, 600, 700])
  })

  it('doubles the price month to month, so the 1-year discount is 50%', () => {
    expect(PLAN_TIERS.map((tier) => planPrice('en-US', 'website', tier, 'monthly'))).toEqual([100, 200, 300])
    expect(PLAN_TIERS.map((tier) => planPrice('pt-BR', 'website', tier, 'monthly'))).toEqual([250, 500, 750])
    expect(ANNUAL_DISCOUNT_PERCENT).toBe(50)
  })
})

describe('planPriceForReference', () => {
  const combinations = LOCALES.flatMap((locale) => PLAN_SELECTIONS.map((selection) => ({ locale, ...selection })))

  it.each(combinations)('prices $product $tier $term features=$features in the $locale currency', ({ locale, ...selection }) => {
    expect(planPriceForReference(planExternalReference(selection), planCurrency(locale))).toBe(planTotal(locale, selection))
  })

  it('charges the new-features add-on on top of the app tiers that carry it, doubled month to month', () => {
    expect(planPriceForReference('plan:app:pages:annual:features', 'usd')).toBe(300)
    expect(planPriceForReference('plan:nextjs-app:design:annual:features', 'usd')).toBe(450)
    expect(planPriceForReference('plan:app:pages:monthly:features', 'usd')).toBe(600)
    expect(planPriceForReference('plan:app:pages:annual:features', 'brl')).toBe(750)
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
      'plan:app:maintenance:annual:features',
      'plan:app:maintenance:monthly:features',
      'plan:nextjs-app:maintenance:annual:features',
      'plan:nextjs-app:maintenance:monthly:features',
      'other:website:pages:annual',
    ]) {
      expect(planPriceForReference(reference, 'usd')).toBeNull()
    }
  })
})

describe('planSelection', () => {
  const references = (featuresOn: boolean) =>
    PLAN_PRODUCTS.flatMap((product) => PLAN_TIERS.map((tier) => planExternalReference(planSelection(product, tier, 'annual', featuresOn))))

  it('adds new features only to the app tiers above maintenance', () => {
    expect(references(true)).toEqual([
      'plan:website:maintenance:annual',
      'plan:website:pages:annual',
      'plan:website:design:annual',
      'plan:app:maintenance:annual',
      'plan:app:pages:annual:features',
      'plan:app:design:annual:features',
      'plan:nextjs-app:maintenance:annual',
      'plan:nextjs-app:pages:annual:features',
      'plan:nextjs-app:design:annual:features',
    ])
  })

  it('adds no new features when the buyer leaves them off', () => {
    expect(references(false).filter((reference) => reference.endsWith(':features'))).toEqual([])
  })
})

describe('formatPlanPrice', () => {
  it('formats whole prices in the locale currency', () => {
    expect(formatPlanPrice('en-US', 50)).toBe('$50')
    expect(formatPlanPrice('pt-BR', 1160)).toBe('R$\u00A01.160')
  })
})
