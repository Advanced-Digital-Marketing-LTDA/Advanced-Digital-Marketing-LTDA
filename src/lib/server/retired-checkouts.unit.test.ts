import { describe, expect, it } from 'vitest'
import { retiredCheckoutTotal } from './retired-checkouts'

describe('retiredCheckoutTotal', () => {
  it.each([
    ['seo-content+backlinks+conversion-tracking', 'usd', { amount: 1500, isFloor: false }],
    ['seo-content+paid-search+hosting', 'usd', { amount: 560, isFloor: true }],
    ['package:backlinks:annual', 'usd', { amount: 300, isFloor: false }],
    ['package:seo-content:monthly+backlinks:monthly+paid-search', 'brl', { amount: 3250, isFloor: true }],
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
    ['package:geo:monthly', 'brl'],
    ['package:backlinks', 'usd'],
    ['backlinks+seo-content', 'usd'],
    ['seo-content+seo-content', 'usd'],
    ['hosting+hosting', 'usd'],
    ['plan:website:pages:weekly', 'brl'],
    ['website-build:website:new', 'brl'],
  ])('rejects %o in %s', (reference, currency) => {
    expect(retiredCheckoutTotal(reference, currency)).toBeNull()
  })
})
