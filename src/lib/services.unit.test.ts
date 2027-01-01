/**
 * Guards the option-CTA anchor invariant: one-time and free options must never
 * default into the recurring package builder (Pricing) or inherit a
 * pricing section that does not contain them (#builds for the one-time web
 * audits) — they resolve to the contact form (with the option's
 * subject when it has one).
 *
 * The resolution uses the same `resolveOptionCtaHref` that `ServiceOptions.svelte`
 * renders with, so the test guards the real click destination — never the raw
 * data field.
 */
import fc from 'fast-check'
import { describe, expect, it, vi } from 'vitest'
import { CATALOG_SERVICE_IDS, SERVICES, isSubscribable } from './catalog'
import { contactTopic } from './contact-topic'
import { LOCALES } from './locale'
import { CORE_WEB_VITALS_CONTENT_BY_LOCALE, TECHNICAL_SEO_CONTENT_BY_LOCALE } from './server/technical-seo'
import { preselectedServices, resolveOptionCtaHref, resolveServiceSlug, serviceForPath, serviceNavigation, SERVICE_CONTENT, SERVICE_IDS, SERVICE_PAGE_IDS, SERVICE_ROUTES, SUBSERVICE_IDS, SUBSERVICE_PARENT } from './services'

const CONTACT_ROUTE = '/contact/'
const ROUTES = { contact: CONTACT_ROUTE, pricing: '/pricing/' }

describe('services ticked from the Pricing address', () => {
  it('ticks exactly the service named, for every service on sale', () => {
    const onSale = CATALOG_SERVICE_IDS.filter((id) => isSubscribable(SERVICES[id]))
    expect(onSale.length).toBeGreaterThan(0)
    for (const id of onSale) expect(preselectedServices(id)).toEqual([id])
  })

  it('ticks nothing without a service, and warns about one it does not sell', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(preselectedServices(null)).toEqual([])
    expect(warn).not.toHaveBeenCalled()
    const unknown = ['nope', '', 'toString', 'ai-automation', 'seo-content,backlinks']
    for (const raw of unknown) expect(preselectedServices(raw), raw).toEqual([])
    expect(warn).toHaveBeenCalledTimes(unknown.length)
    warn.mockRestore()
  })
})

describe('service page addresses', () => {
  it.each(LOCALES)('resolves every service from its own address on %s', (locale) => {
    for (const id of SERVICE_IDS) {
      const route = SERVICE_ROUTES[id][locale]
      expect(serviceForPath(route)).toBe(id)
      expect(resolveServiceSlug(locale, route.split('/').at(-2)!)).toBe(id)
    }
  })

  it('answers a translated slug only under its own language', () => {
    expect(resolveServiceSlug('en-US', 'gestao-de-redes-sociais')).toBeUndefined()
    expect(resolveServiceSlug('pt-BR', 'social-media-management')).toBeUndefined()
    expect(serviceForPath('/services/gestao-de-redes-sociais/')).toBeUndefined()
    expect(serviceForPath('/pt-br/servicos/social-media-management/')).toBeUndefined()
    for (const slug of ['', 'nope', 'media-management', 'services/geo']) expect(resolveServiceSlug('en-US', slug), slug).toBeUndefined()
  })
})

describe('subservice pages', () => {
  const locales = fc.constantFrom(...LOCALES)
  const slugOf = (route: string) => route.split('/').at(-2)!

  it('answers only at the full address under the parent', () => {
    const slash = fc.constantFrom('', '/')
    const other = fc.constantFrom(...SERVICE_IDS)
    fc.assert(fc.property(fc.constantFrom(...SUBSERVICE_IDS), locales, other, slash, (child, locale, id, end) => {
      const parent = SERVICE_ROUTES[SUBSERVICE_PARENT[child]][locale]
      const slug = slugOf(SERVICE_ROUTES[child][locale])
      expect(serviceForPath(`${parent}${slug}${end}`)).toBe(child)
      expect(resolveServiceSlug(locale, slug)).toBeUndefined()
      const elsewhere = `${SERVICE_ROUTES[id][locale]}${slug}${end}`
      expect(serviceForPath(elsewhere)).toBe(id === SUBSERVICE_PARENT[child] ? child : undefined)
    }))
  })

  it.each(LOCALES)('lists every service page once in the %s menu, each subservice under its parent', (locale) => {
    const menu = serviceNavigation(locale)
    expect(menu.map((item) => item.to).sort()).toEqual(SERVICE_PAGE_IDS.map((id) => SERVICE_ROUTES[id][locale]).sort())
    expect(new Set(menu.map((item) => item.to)).size).toBe(SERVICE_IDS.length + SUBSERVICE_IDS.length)
    menu.forEach((item, index) => {
      const parent = menu.slice(0, index + 1).findLast((candidate) => !candidate.sub)!
      expect(item.to.startsWith(parent.to), `${item.to} under ${parent.to}`).toBe(true)
      expect(item.sub, item.to).toBe(menu.some((other) => other !== item && item.to.startsWith(other.to)))
    })
  })

  it.each(LOCALES)('names the request on every %s contact link in the page copy', (locale) => {
    for (const content of [TECHNICAL_SEO_CONTENT_BY_LOCALE[locale], CORE_WEB_VITALS_CONTENT_BY_LOCALE[locale]]) {
      const subjects = [...JSON.stringify(content).matchAll(/\?subject=([^"\\]+)/g)].map(([, subject]) => decodeURIComponent(subject))
      expect(subjects.length).toBeGreaterThan(0)
      for (const subject of subjects) expect(contactTopic(locale, subject), subject).toBeDefined()
    }
  })
})

describe('service option CTA anchors', () => {
  it('routes every one-time or free option to the contact form (never a pricing section)', () => {
    let checked = 0
    for (const locale of ['en-US', 'pt-BR'] as const) {
      for (const service of Object.values(SERVICE_CONTENT[locale])) {
        for (const option of service.options) {
          const isRecurring = option.per.includes('Per month') || option.per.includes('Por mês')
          if (!isRecurring) {
            checked += 1
            const href = resolveOptionCtaHref(option, service, ROUTES)
            expect(
              href.startsWith(CONTACT_ROUTE),
              `${locale} · ${service.navLabel} · ${option.name} must resolve to the contact form, not a pricing section (got ${href})`,
            ).toBe(true)
          }
        }
      }
    }
    // Fails loudly if a `per` string is reworded and silently empties the guard.
    expect(checked, 'no one-time option was classified — check the `per` copy match').toBe(16)
  })

  it('never points any option at the recurring checkout anchor', () => {
    let checked = 0
    for (const locale of ['en-US', 'pt-BR'] as const) {
      for (const service of Object.values(SERVICE_CONTENT[locale])) {
        for (const option of service.options) {
          const isRecurring = option.per.includes('Per month') || option.per.includes('Por mês')
          if (!isRecurring) {
            checked += 1
            const href = resolveOptionCtaHref(option, service, ROUTES)
            expect(
              href,
              `${locale} · ${service.navLabel} · ${option.name} must not link to the recurring checkout`,
            ).not.toMatch(/^#|^\/pricing\//)
          }
        }
      }
    }
    expect(checked, 'no one-time option was classified — check the `per` copy match').toBe(16)
  })

  it.each([
    { service: 'technical-seo' as const, subject: 'Technical SEO request', id: 'seo-content' },
    { service: 'technical-seo' as const, subject: 'Backlinks request', id: 'backlinks' },
    { service: 'geo' as const, subject: 'Visibility retainer inquiry', id: 'geo' },
    { service: 'social-media-management' as const, subject: 'Social media management request', id: 'social-media-management' },
    { service: 'crm-management' as const, subject: 'CRM management request', id: 'crm-management' },
  ])('opens Pricing with only $id ticked', ({ service, subject, id }) => {
    for (const locale of ['en-US', 'pt-BR'] as const) {
      const content = SERVICE_CONTENT[locale][service]
      const option = content.options.find((candidate) => candidate.subject === subject)!
      expect(resolveOptionCtaHref(option, content, ROUTES)).toBe(`/pricing/?preselect=${id}`)
    }
  })

  it('keeps the Build retainer CTA out of the package builder', () => {
    // The Build retainer is a fixed-price monthly product the subscription
    // catalog does not contain, so its CTA must go to the contact form with
    // the subject.
    const retainerSubjects = ['Build retainer inquiry']
    let checked = 0
    for (const locale of ['en-US', 'pt-BR'] as const) {
      for (const service of Object.values(SERVICE_CONTENT[locale])) {
        for (const option of service.options) {
          if (!retainerSubjects.includes(option.subject)) continue
          checked += 1
          const href = resolveOptionCtaHref(option, service, ROUTES)
          expect(href.startsWith(CONTACT_ROUTE), `${locale} · ${service.navLabel} · ${option.name} (got ${href})`).toBe(true)
          expect(href).toContain(encodeURIComponent(option.subject))
        }
      }
    }
    // One match per retainer subject per locale — a reworded subject must fail.
    expect(checked, 'a retainer subject was reworded and dropped out of the guard').toBe(2)
  })

  it('carries the option subject into the contact URL when the anchor resolves to the form', () => {
    // The shared resolver must produce the same href ServicePage renders:
    // explicit null → /contact/?subject=… when the option has one.
    const option = { pricingAnchor: null as string | null, subject: 'Build audit request' }
    expect(resolveOptionCtaHref(option, { pricingAnchor: '#builds' }, ROUTES)).toBe(
      '/contact/?subject=Build%20audit%20request',
    )
    expect(resolveOptionCtaHref({ ...option, subject: undefined }, { pricingAnchor: '#builds' }, ROUTES)).toBe(
      '/contact/',
    )
    // Explicit anchor wins over both the service default and the subject.
    expect(resolveOptionCtaHref({ ...option, pricingAnchor: '#options' }, { pricingAnchor: '#builds' }, ROUTES)).toBe(
      '#options',
    )
  })
})
