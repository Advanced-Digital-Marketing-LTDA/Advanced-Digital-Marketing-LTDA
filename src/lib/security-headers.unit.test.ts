import { describe, expect, it } from 'vitest'
import { SECURITY_HEADERS, applySecurityHeaders } from './security-headers'

describe('security headers', () => {
  it('sets every header with its exact value', () => {
    const headers = new Headers()
    applySecurityHeaders(headers)
    expect(Object.fromEntries(headers)).toEqual({
      'strict-transport-security': 'max-age=31536000',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      'cross-origin-opener-policy': 'same-origin',
    })
  })

  it('replaces values already on the response', () => {
    const headers = new Headers({ 'X-Frame-Options': 'SAMEORIGIN' })
    applySecurityHeaders(headers)
    expect(headers.get('X-Frame-Options')).toBe('DENY')
  })

  it('cannot be mutated at runtime', () => {
    expect(Object.isFrozen(SECURITY_HEADERS)).toBe(true)
  })
})
