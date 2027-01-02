import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { portfolioIndex } from '.'
import { LOCALES } from '../../locale'
import { addressed, onlyUses, parsePart, single } from './copy'
import { picture } from './pictures'

const word = fc.stringMatching(/^[a-z]{1,12}$/)
const FIELDS = ['copy', 'points', 'links', 'pictures', 'parts'] as const
const fields = fc.subarray([...FIELDS])
const WRITTEN = { copy: 'Text.', points: '- **Lead** text', links: '[Label](/page/)', pictures: '![Alt](shot)', parts: '## Card' }

describe('portfolio copy guards', () => {
  it('refuses a part exactly when it holds something its page does not show', () => {
    fc.assert(fc.property(word, fields, fields, (heading, written, shown) => {
      const source = [heading, ...FIELDS.filter((field) => written.includes(field)).map((field) => WRITTEN[field])].join('\n\n')
      const part = parsePart(source)
      const hidden = written.filter((field) => !shown.includes(field))
      if (hidden.length === 0) expect(onlyUses(part, ...shown)).toBe(part)
      else for (const field of hidden) expect(() => onlyUses(part, ...shown)).toThrow(field)
    }))
  })

  it('refuses a part without a heading, at any level, instead of taking its text as one', () => {
    fc.assert(fc.property(word, word, fc.constantFrom('', '## ', `## Part\n\n### `), (page, text, marker) => {
      expect(() => parsePart(marker ? `${page}\n\n${marker}\n\n${text}` : `\n\n${text}`)).toThrow('without a heading')
    }))
  })

  it('accepts a link to an address and refuses a bare name, wherever it stands in the list', () => {
    const address = fc.tuple(fc.constantFrom('https://', '/', '#'), word).map((pieces) => pieces.join(''))
    const link = (href: string) => ({ label: 'Label', href })
    fc.assert(fc.property(fc.array(address), fc.array(address), word, (before, after, name) => {
      const good = [...before, ...after].map(link)
      expect(addressed(good)).toBe(good)
      expect(() => addressed([...before, name, ...after].map(link))).toThrow(name)
    }))
  })

  it('takes the only entry of a list and refuses a list of any other length', () => {
    fc.assert(fc.property(fc.array(fc.integer(), { maxLength: 5 }), fc.integer(), (others, entry) => {
      expect(single([entry], 'entry')).toBe(entry)
      const list = others.length === 1 ? [...others, entry] : others
      expect(() => single(list, 'entry')).toThrow(`found ${list.length}`)
    }))
  })

  it('refuses a picture name it does not have', () => {
    fc.assert(fc.property(word, fc.constantFrom('constructor', 'toString', ''), (name, inherited) => {
      for (const id of [`missing-${name}`, inherited]) expect(() => picture({ id, alt: name })).toThrow('Unknown portfolio picture')
    }))
  })

  it('puts only landscape pictures on the cards', () => {
    fc.assert(fc.property(fc.constantFrom(...LOCALES), (locale) => {
      const { websites, apps } = portfolioIndex(locale)
      for (const { cover } of [...websites.items, ...apps.items]) if (cover) expect(cover.width).toBeGreaterThan(cover.height)
    }))
  })
})
