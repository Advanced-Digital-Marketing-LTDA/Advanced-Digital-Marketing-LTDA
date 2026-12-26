/** Guards what the address ticks on the Pricing page, and where the page's own links and the service pages' links lead. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import { SITE_MOTION } from '$lib/client/site-motion'
import { LOCALE_ROUTES, LOCALES, type Locale } from '$lib/locale'
import { PACKAGE_PRESELECT, type PackagePageId } from '$lib/services'
import PackageCta from './PackageCta.svelte'
import PricingPage from './PricingPage.svelte'

const state = vi.hoisted(() => ({ url: new URL('https://example.test/pricing/') }))
vi.mock('$app/state', () => ({ page: state }))

afterEach(() => vi.restoreAllMocks())

/** The value of every ticked box, by its position in the list. */
function tickedAt(locale: Locale, query: string): number[] {
  state.url = new URL(`${LOCALE_ROUTES.pricing[locale]}${query}`, 'https://example.test')
  const { body } = render(PricingPage, { props: { locale }, context: new Map([[SITE_MOTION, { state: { hero: 'waiting' } }]]) })
  const boxes = [...body.matchAll(/<input[^>]*type="checkbox"[^>]*>/g)].map(([box]) => /\schecked(?:[\s>=]|$)/.test(box))
  expect(boxes).toHaveLength(6)
  return boxes.flatMap((checked, i) => (checked ? [i] : []))
}

const buttonHref = (locale: Locale, service?: PackagePageId) =>
  /<a class="btn btn-solid" href="([^"]+)"/.exec(render(PackageCta, { props: { locale, service } }).body)?.[1]

describe.each(LOCALES)('Pricing on %s', (locale) => {
  it('opens with nothing ticked, also from the Services page button', () => {
    expect(tickedAt(locale, '')).toEqual([])
    expect(buttonHref(locale)).toBe(LOCALE_ROUTES.pricing[locale])
  })

  it('ticks nothing and warns for a service it does not sell', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(tickedAt(locale, '?preselect=nope')).toEqual([])
    expect(warn).toHaveBeenCalled()
  })

  it('ticks only the service of the page whose button opened it', () => {
    const expected: Record<PackagePageId, number> = { 'technical-seo': 0, geo: 2, 'paid-search': 4, 'meta-ads': 5 }
    for (const service of Object.keys(PACKAGE_PRESELECT) as PackagePageId[]) {
      const href = new URL(buttonHref(locale, service)!, 'https://example.test')
      expect(href.pathname).toBe(LOCALE_ROUTES.pricing[locale])
      expect(tickedAt(locale, href.search), service).toEqual([expected[service]])
    }
  })
})
