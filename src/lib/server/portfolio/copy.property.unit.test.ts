import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { parsePart } from './copy'

const text = fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ,.]{0,30}[a-z.]$/)
const target = fc.webPath().filter((path) => /^[^\s()]+$/.test(path))
const content = fc.record({
  heading: text,
  copy: fc.array(text, { maxLength: 4 }),
  points: fc.array(fc.record({ lead: text, text }), { maxLength: 4 }),
  links: fc.array(fc.record({ label: text, href: target }), { maxLength: 3 }),
  pictures: fc.array(fc.record({ alt: text, id: target }), { maxLength: 3 }),
})
type Content = typeof content extends fc.Arbitrary<infer T> ? T : never

const write = ({ heading, copy, points, links, pictures }: Content) => [
  heading,
  ...pictures.map(({ alt, id }) => `![${alt}](${id})`),
  ...copy,
  ...links.map(({ label, href }) => `[${label}](${href})`),
  ...points.map((point) => `- **${point.lead}** ${point.text}`),
].join('\n\n')

describe('portfolio copy', () => {
  it('reads back every heading, paragraph, point, link and picture, under its own heading and in order', () => {
    const section = fc.record({ own: content, cards: fc.array(content, { maxLength: 3 }) })
    fc.assert(fc.property(content, fc.array(section, { maxLength: 4 }), (page, sections) => {
      const source = [write(page), ...sections.flatMap(({ own, cards }) => [`## ${write(own)}`, ...cards.map((card) => `### ${write(card)}`)])].join('\n\n')
      expect(parsePart(source)).toEqual({
        ...page,
        parts: sections.map(({ own, cards }) => ({ ...own, parts: cards.map((card) => ({ ...card, parts: [] })) })),
      })
    }))
  })

  it('refuses a line that is only partly a point, link or picture', () => {
    const broken = fc.tuple(fc.constantFrom('- ', '- **', '[', '![', '#### ', '**'), text).map((pieces) => pieces.join(''))
    fc.assert(fc.property(content, broken, (page, line) => {
      for (const above of ['', '## Part\n\n', '## Part\n\n### Card\n\n']) expect(() => parsePart(`${write(page)}\n\n${above}${line}`)).toThrow(line)
    }))
  })
})
