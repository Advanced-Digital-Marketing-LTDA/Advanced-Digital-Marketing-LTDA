/** Guards that the en-US Stripe return page shows the payment reference, and claims a payment, only for the states Stripe verified. */
import { describe, expect, it } from 'vitest'
import { render } from 'svelte/server'
import Page from './+page.svelte'
import { SITE_MOTION } from '$lib/client/site-motion'
import type { StripeCompletionState } from '$lib/server/stripe-completion'

function renderState(data: StripeCompletionState): string {
  const context = new Map([[SITE_MOTION, { state: { hero: 'waiting' }, registerHero: () => undefined }]])
  return render(Page, { props: { data } as never, context }).body
}

describe('/checkout/complete/', () => {
  it.each([
    [{ state: 'confirmed', sessionId: 'cs_test_9', amountTotal: 400, clientReferenceId: 'seo-content' }, true, true],
    [{ state: 'payment_pending', sessionId: 'cs_test_9' }, false, true],
    [{ state: 'payment_unconfirmed', sessionId: 'cs_test_9' }, false, false],
    [{ state: 'rate_limited' }, false, false],
    [{ state: 'error' }, false, false],
    [{ state: 'missing' }, false, false],
  ] as const)('for %o claims an approved payment: %s, shows the reference: %s', (data, approved, referenced) => {
    const body = renderState(data)
    expect(body.includes('approved')).toBe(approved)
    expect(body.includes('cs_test_9')).toBe(referenced)
    expect(body).toContain('href="/contact/"')
  })
})
