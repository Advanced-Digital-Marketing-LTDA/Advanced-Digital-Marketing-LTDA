import { readFileSync } from 'node:fs'
import fc from 'fast-check'
import postcss, { type AtRule, type Rule } from 'postcss'
import { describe, expect, it } from 'vitest'
import { leaveFirstPage } from './client/first-page'

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')

const script = read('../app.html')
  .split('<script>')
  .map((part) => part.split('</script>')[0])
  .find((part) => part.includes("'navigation'"))
if (!script) throw new Error('src/app.html has no inline script that reads how the page was opened')
const readOpening = new Function('performance', 'document', script)

/** The classes on <html> after opening a page and then navigating. */
function classesAfter(opening: string, moves: { willUnload: boolean }[]) {
  const classes = new Set<string>()
  const classList = { add: (name: string) => classes.add(name), remove: (name: string) => classes.delete(name) }
  readOpening({ getEntriesByType: () => [{ type: opening }] }, { documentElement: { classList } })
  for (const { willUnload } of moves) leaveFirstPage(classList, willUnload)
  return classes
}

const lateRules: { maxWidth: number; onClass: string; reserved: number }[] = []
postcss.parse(read('../app.css')).walkDecls('content-visibility', ({ parent }) => {
  const rule = parent as Rule
  const maxWidth = /^\(max-width: (\d+)px\)$/.exec((rule.parent as AtRule).params ?? '')?.[1]
  const onClass = /^html\.([\w-]+) \.late-layout > /.exec(rule.selector)?.[1]
  if (!maxWidth || !onClass) throw new Error(`Late layout that is not limited to phones and a marked page: ${rule.selector}`)
  const size = /contain-intrinsic-size: auto (\d+)px/.exec(rule.toString())?.[1]
  lateRules.push({ maxWidth: Number(maxWidth), onClass, reserved: Number(size ?? 0) })
})

const PHONE_MAX = 900
const width = fc.oneof(fc.integer({ min: 240, max: 4000 }), fc.integer({ min: PHONE_MAX - 5, max: PHONE_MAX + 5 }))
const opening = fc.oneof(fc.constant('navigate'), fc.constantFrom('reload', 'back_forward', 'prerender'), fc.string())
const moves = fc.array(fc.record({ willUnload: fc.boolean() }), { maxLength: 3 })

describe('late layout', () => {
  it('runs only on phones, on a freshly opened page, until the visitor moves to another page of the site', () => {
    fc.assert(
      fc.property(width, opening, moves, (w, type, visited) => {
        const classes = classesAfter(type, visited)
        const late = lateRules.map(({ maxWidth, onClass }) => w <= maxWidth && classes.has(onClass))
        const stayed = visited.every(({ willUnload }) => willUnload)
        expect(new Set(late)).toEqual(new Set([w <= PHONE_MAX && type === 'navigate' && stayed]))
      }),
      { numRuns: 1000 },
    )
  })

  it('always reserves space for what is not laid out yet', () => {
    expect(Math.min(...lateRules.map(({ reserved }) => reserved))).toBeGreaterThan(0)
  })
})
