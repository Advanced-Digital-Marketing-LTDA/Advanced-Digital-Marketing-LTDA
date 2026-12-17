/**
 * Guards the contact-form timeout invariant: the browser-side abort timer must
 * be comfortably LONGER than the server's Proton Mail send timeout — same
 * reasoning as the checkout timers (see checkout-timeouts.unit.test.ts).
 */
import { CONTACT_REQUEST_TIMEOUT_MS } from '$lib/constants'
import { PROTON_SEND_TIMEOUT_MS } from '$lib/server/proton-mail'
import { describe, expect, it } from 'vitest'

describe('contact-form timeouts', () => {
  it('leaves headroom for the browser → function → Proton Mail round-trip', () => {
    expect(CONTACT_REQUEST_TIMEOUT_MS).toBeGreaterThanOrEqual(PROTON_SEND_TIMEOUT_MS * 2)
  })
})
