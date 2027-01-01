import { readFileSync } from 'node:fs'
import fc from 'fast-check'
import postcss, { type AtRule, type Rule } from 'postcss'
import { describe, expect, it } from 'vitest'

const css = postcss.parse(readFileSync(new URL('../app.css', import.meta.url), 'utf8'))

type Screen = { width: number; scripting: boolean }

function featureMatches(feature: string, { width, scripting }: Screen) {
  const size = /^\((min|max)-width: (\d+)px\)$/.exec(feature)
  if (size) return size[1] === 'min' ? width >= Number(size[2]) : width <= Number(size[2])
  if (feature === '(scripting: none)') return !scripting
  throw new Error(`Unsupported media feature around a navigation display rule: ${feature}`)
}

function applies(rule: Rule, screen: Screen) {
  const parent = rule.parent
  if (!parent || parent.type === 'root') return true
  const media = parent as AtRule
  if (media.name !== 'media') throw new Error(`Unsupported at-rule around a navigation display rule: @${media.name}`)
  return media.params.split(' and ').every((feature) => featureMatches(feature, screen))
}

/** The display a header part ends up with, given the classes on <html>. */
function display(part: string, screen: Screen, htmlClasses: string[]) {
  let winner = { value: 'block', specificity: -1 }
  css.walkRules((rule) => {
    for (const selector of rule.selectors) {
      const match = /^(?:html(:not\()?\.([\w-]+)\)? )?\.([\w-]+)$/.exec(selector)
      if (!match || match[3] !== part) continue
      const [, negated, htmlClass] = match
      if (htmlClass && htmlClasses.includes(htmlClass) === Boolean(negated)) continue
      rule.walkDecls('display', (declaration) => {
        if (!applies(rule, screen)) return
        const specificity = htmlClass ? 1 : 0
        if (specificity >= winner.specificity) winner = { value: declaration.value, specificity }
      })
    }
  })
  return winner.value
}

const PARTS = ['editorial-nav__links', 'editorial-menu-button', 'editorial-mobile-fallback']
const visible = (screen: Screen, htmlClasses: string[]) => PARTS.filter((part) => display(part, screen, htmlClasses) !== 'none')

const width = fc.integer({ min: 240, max: 4000 })
const htmlClassNames = new Set<string>()
css.walkRules((rule) => {
  for (const [, name] of rule.selector.matchAll(/html[^ ]*?\.([\w-]+)/g)) htmlClassNames.add(name)
})
const htmlClasses = fc.subarray(['nav-enhanced', ...htmlClassNames])

describe('site navigation', () => {
  it('shows exactly one way to navigate, and never a menu button that cannot work', () => {
    fc.assert(
      fc.property(width, fc.boolean(), htmlClasses, (w, scripting, classes) => {
        const shown = visible({ width: w, scripting }, classes)
        expect(shown).toHaveLength(1)
        if (!scripting) expect(shown).not.toContain('editorial-menu-button')
        else expect(shown).not.toContain('editorial-mobile-fallback')
      }),
    )
  })

  it('does not change what is shown when scripts finish loading', () => {
    fc.assert(
      fc.property(width, fc.boolean(), htmlClasses, htmlClasses, (w, scripting, before, after) => {
        expect(visible({ width: w, scripting }, after)).toEqual(visible({ width: w, scripting }, before))
      }),
    )
  })
})
