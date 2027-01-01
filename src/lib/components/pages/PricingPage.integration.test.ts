/** Guards what the address ticks on the Pricing page, and where the page's own links and the service pages' links lead. */
import { describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import { SITE_MOTION } from '$lib/client/site-motion'
import { CATALOG_SERVICE_IDS, SERVICES, formatPrice, isSubscribable } from '$lib/catalog'
import { LOCALE_ROUTES, LOCALES, type Locale } from '$lib/locale'
import { withEarlyCancel } from '$lib/plans'
import { checkoutReturnPath } from '$lib/server/checkout'
import { packageQuote } from '$lib/server/pricing'
import { PACKAGE_PRESELECT, type PackagePageId } from '$lib/services'
import PackageCta from './PackageCta.svelte'
import PricingPage from './PricingPage.svelte'

const state = vi.hoisted(() => ({ url: new URL('https://example.test/pricing/') }))
vi.mock('$app/state', () => ({ page: state }))

function pricingBody(locale: Locale, query: string): string {
  state.url = new URL(`${LOCALE_ROUTES.pricing[locale]}${query}`, 'https://example.test')
  return render(PricingPage, { props: { locale }, context: new Map([[SITE_MOTION, { state: { hero: 'waiting' } }]]) }).body
}

/** The positions of the ticked boxes in the list. */
function tickedAt(locale: Locale, query: string): number[] {
  const boxes = [...pricingBody(locale, query).matchAll(/<input[^>]*type="checkbox"[^>]*>/g)].map(([box]) => /\schecked(?:[\s>=]|$)/.test(box))
  expect(boxes).toHaveLength(CATALOG_SERVICE_IDS.filter((id) => isSubscribable(SERVICES[id])).length)
  return boxes.flatMap((checked, i) => (checked ? [i] : []))
}

const buttonHref = (locale: Locale, service?: PackagePageId) =>
  /<a class="btn btn-solid" href="([^"]+)"/.exec(render(PackageCta, { props: { locale, service } }).body)?.[1]

describe.each(LOCALES)('Pricing on %s', (locale) => {
  it('opens with nothing ticked, also from the Services page button', () => {
    expect(tickedAt(locale, '')).toEqual([])
    expect(buttonHref(locale)).toBe(LOCALE_ROUTES.pricing[locale])
  })

  it('ticks only the service of the page whose button opened it', () => {
    const expected: Record<PackagePageId, number> = { 'technical-seo': 0, geo: 2, 'paid-search': 4, 'meta-ads': 5, 'social-media-management': 6, 'crm-management': 7 }
    for (const service of Object.keys(PACKAGE_PRESELECT) as PackagePageId[]) {
      const href = new URL(buttonHref(locale, service)!, 'https://example.test')
      expect(href.pathname).toBe(LOCALE_ROUTES.pricing[locale])
      expect(tickedAt(locale, href.search), service).toEqual([expected[service]])
    }
  })

  it('sells Core Web Vitals alone from the Technical SEO package section', () => {
    const hrefs = [...render(PackageCta, { props: { locale, service: 'technical-seo' } }).body.matchAll(/href="([^"]+)"/g)]
    const ticked = hrefs.map(([, href]) => tickedAt(locale, new URL(href, 'https://example.test').search))
    const onSale = CATALOG_SERVICE_IDS.filter((id) => isSubscribable(SERVICES[id]))
    expect(ticked).toContainEqual([onSale.indexOf('core-web-vitals')])
  })

  it.each(['social-media-management', 'crm-management'] as const)('quotes what checkout charges for %s on each term', (service) => {
    const { body } = render(PackageCta, { props: { locale, service } })
    for (const term of ['annual', 'monthly'] as const) {
      expect(body, term).toContain(formatPrice(locale, packageQuote([service], {}, term, locale).total))
    }
  })

  it('sells the package, website plans and app plans in sections Stripe can send the buyer back to', () => {
    const sections = pricingBody(locale, '').split(/(?=<section\b)/).flatMap((html) => {
      const id = /^<section[^>]*\bid="([^"]+)"/.exec(html)?.[1]
      return id ? [{ id, buttons: html.match(/<button class="btn btn-solid"/g)?.length }] : []
    })
    expect(sections).toEqual([{ id: 'subscribe', buttons: 1 }, { id: 'builds', buttons: 3 }, { id: 'apps', buttons: 3 }])
    const page = LOCALE_ROUTES.pricing[locale]
    for (const { id } of sections) expect(checkoutReturnPath(locale, page, id)).toBe(`${page}#${id}`)
  })

  it('states the contract by the pay button only when a service sold on one is ticked', () => {
    const form = (query: string) => /<form class="sub-checkout[\s\S]*?<\/form>/.exec(pricingBody(locale, query))?.[0]
    const rule = withEarlyCancel(locale, 'annual', '')
    expect(form('?preselect=geo')).toContain(rule)
    expect(form('?preselect=conversion-tracking')).toContain(rule)
    expect(form('?preselect=social-media-management')).toContain(rule)
    expect(form('?preselect=paid-search')).not.toContain(rule)
  })
})
