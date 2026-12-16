import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { normalizePhone, PHONE_INPUT_MAX_LENGTH } from './phone'

const E164 = /^\+[1-9]\d{7,14}$/

describe('normalizePhone', () => {
  it.each([
    ['(555) 234-5678', 'en-US', '+15552345678'],
    ['555.234.5678', 'en-US', '+15552345678'],
    ['1 555 234 5678', 'en-US', '+15552345678'],
    ['+1 555 234 5678', 'pt-BR', '+15552345678'],
    ['(11) 91234-5678', 'pt-BR', '+5511912345678'],
    ['55 11 91234-5678', 'pt-BR', '+5511912345678'],
    ['+55 11 91234-5678', 'en-US', '+5511912345678'],
  ] as const)('reads %s on the %s form as %s', (raw, locale, expected) => {
    expect(normalizePhone(raw, locale)).toBe(expected)
  })

  it.each([
    ['', 'en-US'], ['123', 'en-US'], ['(055) 234-5678', 'en-US'], ['555-234-567x', 'en-US'],
    ['+0 555 234 5678', 'en-US'], ['+1 2', 'en-US'], ['(11) 91234-5678', 'en-US'],
    ['(01) 91234-5678', 'pt-BR'], ['11 3456-7890', 'pt-BR'], ['5552345678', 'pt-BR'], ['15552345678', 'pt-BR'], ['5552345678901234', 'pt-BR'], ['+1 555 234 5678 ext 9', 'en-US'],
  ] as const)('rejects %s on the %s form', (raw, locale) => {
    expect(normalizePhone(raw, locale)).toBeUndefined()
  })

  it('rejects input longer than the field allows', () => {
    expect(normalizePhone(`+1555234567${' '.repeat(PHONE_INPUT_MAX_LENGTH)}8`, 'en-US')).toBeUndefined()
  })

  it('returns only E.164 numbers for any input', () => {
    fc.assert(fc.property(fc.string(), fc.constantFrom('en-US', 'pt-BR' as const), (raw, locale) => {
      const result = normalizePhone(raw, locale)
      if (result !== undefined) expect(result).toMatch(E164)
    }))
  })

  it('ignores spaces, dots, dashes and parentheses', () => {
    const digit = fc.integer({ min: 0, max: 9 }).map(String)
    const separator = fc.constantFrom('', ' ', '-', '.', '(', ')')
    fc.assert(fc.property(fc.array(digit, { minLength: 9, maxLength: 9 }), fc.array(separator, { minLength: 10, maxLength: 10 }), (rest, seps) => {
      const digits = `5${rest.join('')}`
      const formatted = [...digits].map((d, i) => `${seps[i]}${d}`).join('')
      expect(normalizePhone(formatted, 'en-US')).toBe(normalizePhone(digits, 'en-US'))
    }))
  })

  it('is idempotent: an E.164 result reads back as itself on either form', () => {
    const national = fc.tuple(fc.integer({ min: 2, max: 9 }), fc.stringMatching(/^\d{9}$/)).map(([a, b]) => `${a}${b}`)
    fc.assert(fc.property(national, (digits) => {
      const e164 = normalizePhone(digits, 'en-US')
      expect(e164).toBeDefined()
      expect(normalizePhone(e164!, 'en-US')).toBe(e164)
      expect(normalizePhone(e164!, 'pt-BR')).toBe(e164)
    }))
  })
})
