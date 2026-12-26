import { describe, expect, it } from 'vitest'
import { retiredAppPlanTotal, retiredCheckoutTotal } from './retired-checkouts'

describe('retiredCheckoutTotal', () => {
  it.each([
    ['seo-content+backlinks+conversion-tracking', 'usd', { amount: 1500, isFloor: false }],
    ['seo-content+paid-search+hosting', 'usd', { amount: 560, isFloor: true }],
    ['website-build:ecommerce:migration', 'usd', { amount: 3000, isFloor: false }],
    ['plan:website:pages:annual', 'brl', { amount: 580, isFloor: false }],
    ['plan:nextjs-app:design:monthly:features', 'brl', { amount: 5220, isFloor: false }],
  ])('keeps recognizing %s in %s', (reference, currency, expected) => {
    expect(retiredCheckoutTotal(reference, currency)).toEqual(expected)
  })

  it.each([
    ['', 'usd'],
    ['seo-content', 'brl'],
    ['seo-content', null],
    ['seo-content', 'eur'],
    ['package:seo-content:annual', 'usd'],
    ['backlinks+seo-content', 'usd'],
    ['seo-content+seo-content', 'usd'],
    ['hosting+hosting', 'usd'],
    ['plan:website:pages:weekly', 'brl'],
    ['website-build:website:new', 'brl'],
  ])('rejects %o in %s', (reference, currency) => {
    expect(retiredCheckoutTotal(reference, currency)).toBeNull()
  })
})

describe('retiredAppPlanTotal', () => {
  it.each([
    ['plan:app:maintenance:annual:features', 'usd', 250],
    ['plan:app:maintenance:monthly:features', 'usd', 500],
    ['plan:nextjs-app:maintenance:annual:features', 'usd', 350],
    ['plan:nextjs-app:maintenance:monthly:features', 'usd', 700],
    ['plan:app:maintenance:annual:features', 'brl', 625],
    ['plan:app:maintenance:monthly:features', 'brl', 1250],
    ['plan:nextjs-app:maintenance:annual:features', 'brl', 875],
    ['plan:nextjs-app:maintenance:monthly:features', 'brl', 1750],
  ] as const)('expects exactly the amount %s charged in %s', (reference, currency, amount) => {
    expect(retiredAppPlanTotal(reference, currency)).toEqual({ amount, isFloor: false })
  })

  it.each(['plan:app:maintenance:annual', 'plan:app:pages:annual:features', 'plan:website:maintenance:annual:features'])('rejects %s', (reference) => {
    expect(retiredAppPlanTotal(reference, 'usd')).toBeNull()
  })
})
