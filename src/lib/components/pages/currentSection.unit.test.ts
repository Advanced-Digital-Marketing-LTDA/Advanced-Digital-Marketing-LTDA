import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { currentSection } from './currentSection'

// Heading positions as they sit on a page: each one lower than the one before.
const tops = fc
  .tuple(fc.integer({ min: -5000, max: 5000 }), fc.array(fc.integer({ min: 1, max: 900 }), { minLength: 1, maxLength: 40 }))
  .map(([start, gaps]) => gaps.reduce<number[]>((list, gap) => [...list, list[list.length - 1] + gap], [start]))
const line = fc.integer({ min: -6000, max: 40000 })

describe('current section', () => {
  it('is the last heading that has reached the line', () => {
    fc.assert(fc.property(tops, line, (positions, at) => {
      const current = currentSection(positions, at)
      positions.forEach((top, index) => expect(top <= at).toBe(index <= current))
    }))
  })

  it('never moves back as the page scrolls down', () => {
    fc.assert(fc.property(tops, line, fc.nat(20000), (positions, at, scrolled) => {
      expect(currentSection(positions.map((top) => top - scrolled), at)).toBeGreaterThanOrEqual(currentSection(positions, at))
    }))
  })
})
