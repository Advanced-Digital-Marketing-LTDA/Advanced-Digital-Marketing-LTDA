import { afterEach, describe, expect, it, vi } from 'vitest'
import { choseEnglish, saveLanguagePreference } from './language-preference'

afterEach(() => vi.unstubAllGlobals())

describe('chosen language', () => {
  it.each([
    ['', false],
    ['a=1; language=pt-BR', false],
    ['other_language=en-US', false],
    ['language=en-US', true],
    ['a=1; language=en-US; b=2', true],
  ])('for cookies "%s" is English: %s', (cookie, expected) => {
    vi.stubGlobal('document', { cookie })
    expect(choseEnglish()).toBe(expected)
  })

  it('follows the language the visitor saves', () => {
    vi.stubGlobal('location', { protocol: 'https:' })
    vi.stubGlobal('document', { cookie: '' })
    saveLanguagePreference('en-US')
    expect(choseEnglish()).toBe(true)
    saveLanguagePreference('pt-BR')
    expect(choseEnglish()).toBe(false)
  })
})
