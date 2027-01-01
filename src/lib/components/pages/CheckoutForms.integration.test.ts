/**
 * Guards the two checkout forms (SubscribeSection, PlanPricing) on
 * both locales: they show the amounts Stripe charges, in the page's currency.
 * The forms submit through `fetchCheckoutUrl`, which only posts to
 * /api/checkout/stripe (see src/lib/client/checkout.unit.test.ts).
 */
import { describe, expect, it, vi } from 'vitest'
import fc from 'fast-check'
import { render } from 'svelte/server'
import SubscribeSection from './SubscribeSection.svelte'
import PlanPricing from './PlanPricing.svelte'
import { LOCALE_ROUTES, LOCALES } from '$lib/locale'
import { SERVICE_ROUTES } from '$lib/services'
import { checkoutReturnPath } from '$lib/server/checkout'
import { packageQuote } from '$lib/server/pricing'
import { CATALOG_SERVICE_IDS, SERVICES, formatPrice, isSubscribable, type CatalogServiceId } from '$lib/catalog'

vi.mock('$app/state', () => ({ page: { url: new URL('https://example.test/pricing/') } }))

/** Every displayed price cell and the total of a rendered form. */
function priceCells(body: string): string[] {
  const cells = body.matchAll(/<span class="sub-price">\s*<b>(.*?)<\/b>|<div class="sub-total"[^>]*>\s*<span>[^<]*<\/span>\s*<b>([^<]*)/gs)
  // The price charged is the last text of its cell, after a struck-through one.
  return [...cells].map(([, price, total]) => (price ?? total).split('>').slice(-1)[0].trim())
}

describe('SubscribeSection (Stripe, page currency)', () => {
  it.each([
    { locale: 'en-US' as const, prices: ['$300', '$600', '$300', '$100', '$100', '$100', '$300', '$300', '$200', '$500'] },
    { locale: 'pt-BR' as const, prices: ['R$\u00A0750', 'R$\u00A01.500', 'R$\u00A0750', 'R$\u00A0250', 'R$\u00A0250', 'R$\u00A0250', 'R$\u00A0750', 'R$\u00A0750', 'R$\u00A0500', 'R$\u00A01.250'] },
  ])('$locale opens on the 1-year prices, with the ads minimum and the total of the selection', ({ locale, prices }) => {
    const { body } = render(SubscribeSection, { props: { locale, preselect: ['seo-content', 'conversion-tracking', 'paid-search'] } })
    expect(priceCells(body)).toEqual(prices)
  })

  it('asks for a monthly spend only for the selected ads services, and never for an email', () => {
    const { body } = render(SubscribeSection, { props: { locale: 'en-US', preselect: ['paid-search', 'seo-content'] } })
    const asking = body.split('<div class="sub-row').filter((row) => row.includes('inputmode="decimal"'))
    expect(asking).toHaveLength(1)
    // The one row that asks is the ticked ads service, at the minimum fee while its spend is blank.
    expect(asking[0]).toContain(SERVICES['paid-search'].name['en-US'])
    expect(priceCells(asking[0])[0]).toBe('$100')
    expect(body).not.toContain('type="email"')
  })

  it.each(LOCALES)('names by the %s pay button only the services on the 1-year term, as Stripe does', (locale) => {
    const preselect = ['geo', 'conversion-tracking', 'paid-search'] as const
    const { body } = render(SubscribeSection, { props: { locale, preselect: [...preselect] } })
    const form = /<form class="sub-checkout[\s\S]*?<\/form>/.exec(body)?.[0]
    expect(form).toContain(packageQuote(preselect, { 'paid-search': { monthlyAdSpend: 0 } }, 'annual', locale).contract?.notice)
    expect(form).toContain(SERVICES['conversion-tracking'].name[locale])
    expect(form).toContain(SERVICES.geo.name[locale])
    expect(form).not.toContain(SERVICES['paid-search'].name[locale])
  })

  it('describes the pay button with the contract note only while the note is shown', () => {
    const described = (preselect: CatalogServiceId[]) => {
      const { body } = render(SubscribeSection, { props: { locale: 'en-US', preselect } })
      const id = /<button[^>]*type="submit"[^>]*aria-describedby="([^"]+)"/.exec(body)?.[1]
      return [...body.matchAll(/<p[^>]*\bid="([^"]+)"[^>]*>([^<]*)/g)].find((note) => note[1] === id)?.[2]
    }
    expect(described(['geo'])).toBe(packageQuote(['geo'], {}, 'annual', 'en-US').contract?.notice)
    expect(described(['paid-search'])).toBeUndefined()
  })
})

describe('SubscribeSection totals with one-time services', () => {
  const isOneTime = (id: CatalogServiceId) => SERVICES[id].pricing.kind === 'one-time'
  const sellable = CATALOG_SERVICE_IDS.filter((id) => isSubscribable(SERVICES[id]))
  const someOf = (ids: CatalogServiceId[]) => fc.oneof(fc.constant([]), fc.uniqueArray(fc.constantFrom(...ids), { minLength: 1 }))
  // Half the packages lack one-time services and half lack monthly ones, so each kind is also sold alone.
  const packages = fc
    .tuple(someOf(sellable.filter(isOneTime)), someOf(sellable.filter((id) => !isOneTime(id))))
    .map((parts) => parts.flat())
    .filter((ids) => ids.length > 0)

  it('shows what checkout charges every month, once, and on the first payment', () => {
    fc.assert(
      fc.property(packages, fc.constantFrom(...LOCALES), (preselect, locale) => {
        const { body } = render(SubscribeSection, { props: { locale, preselect } })
        const shown = [...body.matchAll(/<div class="sub-total[^>]*>\s*<span>[^<]*<\/span>\s*<b>([^<]*)(<small>)?/g)].map(([, amount, perMonth]) => ({ amount: amount.trim(), monthly: !!perMonth }))
        const spends = Object.fromEntries(sellable.map((id) => [id, { monthlyAdSpend: 0 }]))
        const totalOf = (ids: CatalogServiceId[]) => formatPrice(locale, packageQuote(ids, spends, 'annual', locale).total)
        const once = preselect.filter(isOneTime)
        const monthly = preselect.filter((id) => !isOneTime(id))
        expect(shown).toEqual([
          ...(monthly.length > 0 ? [{ amount: totalOf(monthly), monthly: true }] : []),
          ...(once.length > 0 ? [{ amount: totalOf(once), monthly: false }] : []),
          ...(monthly.length > 0 && once.length > 0 ? [{ amount: totalOf(preselect), monthly: false }] : []),
        ])
      }),
    )
  })
})

describe('PlanPricing (Stripe, page currency)', () => {
  it.each([
    { locale: 'en-US' as const, product: 'website' as const, prices: ['$50', '$100', '$150'] },
    { locale: 'en-US' as const, product: 'app' as const, prices: ['$150', '$200', '$250'] },
    { locale: 'pt-BR' as const, product: 'website' as const, prices: ['R$\u00A0125', 'R$\u00A0250', 'R$\u00A0375'] },
    { locale: 'pt-BR' as const, product: 'app' as const, prices: ['R$\u00A0375', 'R$\u00A0500', 'R$\u00A0625'] },
  ])('$locale $product plans open on the 1-year prices', ({ locale, product, prices }) => {
    const { body } = render(PlanPricing, { props: { locale, product } })
    // The crossed-out month-to-month price comes first; the charged price is last.
    const shown = [...body.matchAll(/<p class="opt-price">([\s\S]*?)<\/p>/g)].map((match) =>
      match[1].match(/(?:R\$\u00A0|\$)[\d.,]+/g)?.at(-1),
    )
    expect(shown).toEqual(prices)
  })
})

describe('the section Stripe sends a buyer back to', () => {
  it.each(LOCALES)('exists on the %s page and is accepted by the checkout endpoint', (locale) => {
    const plans = SERVICE_ROUTES['web-development'][locale]
    const forms = [
      { page: plans, section: 'builds', body: render(PlanPricing, { props: { locale, product: 'website' } }).body },
      { page: plans, section: 'apps', body: render(PlanPricing, { props: { locale, product: 'app' } }).body },
      { page: LOCALE_ROUTES.pricing[locale], section: 'subscribe', body: render(SubscribeSection, { props: { locale } }).body },
    ]
    for (const { page, section, body } of forms) {
      expect(/<section[^>]*\bid="([^"]+)"/.exec(body)?.[1]).toBe(section)
      expect(checkoutReturnPath(locale, page, section)).toBe(`${page}#${section}`)
    }
  })
})
