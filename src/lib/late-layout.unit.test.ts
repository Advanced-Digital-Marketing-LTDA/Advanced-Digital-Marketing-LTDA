import { readFileSync } from 'node:fs'
import fc from 'fast-check'
import postcss, { type AtRule, type Rule } from 'postcss'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')

const script = read('../app.html')
  .split('<script>')
  .map((part) => part.split('</script>')[0])
  .find((part) => part.includes("'navigation'"))
if (!script) throw new Error('src/app.html has no inline script that reads how the page was opened')
const readOpening = new Function('performance', 'document', script)

/** The classes on <html> after the page was opened in the given way. */
function classesAfter(type: string) {
  const classes = new Set<string>()
  readOpening({ getEntriesByType: () => [{ type }] }, { documentElement: { classList: classes } })
  return classes
}

const lateRules: { rule: Rule; maxWidth: number; offClass: string }[] = []
postcss.parse(read('../app.css')).walkDecls('content-visibility', ({ parent }) => {
  const rule = parent as Rule
  const maxWidth = /^\(max-width: (\d+)px\)$/.exec((rule.parent as AtRule).params ?? '')?.[1]
  const offClass = /^html:not\(\.([\w-]+)\) /.exec(rule.selector)?.[1]
  if (!maxWidth || !offClass) throw new Error(`Late layout that cannot be switched off: ${rule.selector}`)
  lateRules.push({ rule, maxWidth: Number(maxWidth), offClass })
})

const PHONE_MAX = 900
const width = fc.oneof(fc.integer({ min: 240, max: 4000 }), fc.integer({ min: PHONE_MAX - 5, max: PHONE_MAX + 5 }))
const opening = fc.oneof(fc.constant('navigate'), fc.constantFrom('reload', 'back_forward', 'prerender'), fc.string())

describe('late layout', () => {
  it('runs only on phones, and only on a page that was opened fresh', () => {
    fc.assert(
      fc.property(width, opening, (w, type) => {
        const classes = classesAfter(type)
        const late = lateRules.map(({ maxWidth, offClass }) => w <= maxWidth && !classes.has(offClass))
        expect(new Set(late)).toEqual(new Set([w <= PHONE_MAX && type === 'navigate']))
      }),
      { numRuns: 1000 },
    )
  })

  it('always reserves space for what is not laid out yet', () => {
    for (const { rule } of lateRules) {
      const sizes = rule.nodes.filter((node) => node.type === 'decl' && node.prop === 'contain-intrinsic-size')
      expect(sizes).toHaveLength(1)
    }
  })
})
