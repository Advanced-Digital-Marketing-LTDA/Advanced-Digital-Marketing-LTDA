import { describe, expect, it } from 'vitest'
import { longDate } from './long-date'

describe('longDate', () => {
  it('writes the same calendar day in each language', () => {
    expect(longDate('en-US', '2026-12-26')).toBe('December 26, 2026')
    expect(longDate('pt-BR', '2026-12-26')).toBe('26 de dezembro de 2026')
    expect(longDate('en-US', '2026-01-01')).toBe('January 1, 2026')
  })

  it('throws on a day that does not exist', () => {
    expect(() => longDate('en-US', '2026-13-01')).toThrow(RangeError)
  })
})
