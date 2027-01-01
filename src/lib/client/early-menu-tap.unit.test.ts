import { readFileSync } from 'node:fs'
import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { takeEarlyMenuTap } from './early-menu-tap'

const template = readFileSync(new URL('../../app.html', import.meta.url), 'utf8')
const [, script] = template.replace('</script>', '<script>').split('<script>')
if (!script) throw new Error('src/app.html has no inline script to note early menu taps')
const noteTaps = new Function('document', script)

type Step = 'menu tap' | 'other tap' | 'ready'

/** Plays the steps on a fresh page and returns whether the menu opens at each 'ready'. */
function play(steps: Step[]) {
  const page = Object.assign(new EventTarget(), { documentElement: { dataset: {} as DOMStringMap } })
  noteTaps(page)
  return steps.flatMap((step) => {
    if (step === 'ready') return [takeEarlyMenuTap(page.documentElement)]
    const click = new Event('click')
    const closest = (selector: string) => (step === 'menu tap' && selector === '.editorial-menu-button' ? {} : null)
    Object.defineProperty(click, 'target', { value: { closest } })
    page.dispatchEvent(click)
    return []
  })
}

const taps = fc.array(fc.constantFrom<Step>('menu tap', 'other tap'), { maxLength: 8 })
const steps = fc.array(fc.constantFrom<Step>('menu tap', 'other tap', 'ready'), { maxLength: 12 })

describe('early menu taps', () => {
  it('opens the menu on ready exactly when it was tapped before', () => {
    fc.assert(
      fc.property(taps, (early) => {
        expect(play([...early, 'ready'])).toEqual([early.includes('menu tap')])
      }),
    )
  })

  it('never opens the menu again for taps the working button already handled', () => {
    fc.assert(
      fc.property(taps, steps, (early, later) => {
        const [, ...afterwards] = play([...early, 'ready', ...later, 'ready'])
        expect(afterwards).not.toContain(true)
      }),
    )
  })
})
