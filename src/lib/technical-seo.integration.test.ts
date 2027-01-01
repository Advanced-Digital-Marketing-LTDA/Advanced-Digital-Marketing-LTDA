import { describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import TechnicalSeoPage from './components/pages/TechnicalSeoPage.svelte'
import { LOCALES } from './locale'
import { SERVICE_ROUTES } from './services'
import { TECHNICAL_SEO_CONTENT_BY_LOCALE } from './server/technical-seo'
import ServicePage from './components/pages/ServicePage.svelte'
import { SITE_MOTION } from './client/site-motion'
import TechnicalSeoRouteFixture from './test-utils/TechnicalSeoRouteFixture.svelte'
import { load as serverLoad } from '../routes/services/[slug]/+page.server'
import { load as pageLoad } from '../routes/services/[slug]/+page'
import { load as portugueseServerLoad } from '../routes/pt-br/servicos/[slug]/+page.server'
import { load as portuguesePageLoad } from '../routes/pt-br/servicos/[slug]/+page'

const state = vi.hoisted(() => ({ url: new URL('https://example.test/services/technical-seo/') }))
vi.mock('$app/state', () => ({ page: state }))
vi.mock('$app/environment', () => ({ browser: false }))

describe('technical SEO route slug validation', () => {
  it.each(['en-US', 'pt-BR'] as const)('keeps unknown slugs out of the %s article and returns 404', (locale) => {
    const params = { slug: 'technical-seo-unknown' }
    const data = locale === 'en-US' ? serverLoad({ params }) : portugueseServerLoad({ params })
    expect(data.technicalSeo).toBeNull()
    const load = locale === 'en-US' ? pageLoad : portuguesePageLoad
    expect(() => load({ params, data })).toThrow(expect.objectContaining({ status: 404 }))
  })
})

function documentFor(query = '') {
  state.url = new URL(`/services/technical-seo/${query}`, 'https://example.test')
  return render(TechnicalSeoRouteFixture, {
    props: { data: { ...pageLoad({ params: { slug: 'technical-seo' }, data: serverLoad({ params: { slug: 'technical-seo' } }) }), serverNow: new Date(), portugueseSuggestion: null } },
  })
}

function optionCard(body: string, preselect: string) {
  return body.match(/<article class="opt[^\"]*">[\s\S]*?<\/article>/g)?.find((card) => card.includes(`?preselect=${preselect}"`))
}

describe('English technical SEO page', () => {
  it('links every jump to a section of the page', () => {
    const { body } = documentFor()
    const jumps = [...body.match(/<nav class="seo-jumps[^>]*>[\s\S]*?<\/nav>/)![0].matchAll(/href="#([^"]+)"/g)].map((match) => match[1])
    expect(jumps.length).toBeGreaterThan(0)
    for (const id of jumps) expect(body).toContain(`id="${id}"`)
  })

  it('retains canonical and language alternates', () => {
    const { head } = documentFor()
    expect(head).toContain('rel="canonical" href="https://advanceddigitalmarketingltda.com/services/technical-seo/"')
    expect(head).toContain('hreflang="pt-BR"')
  })

  it('shows both contract prices and links each option to Pricing', () => {
    const { body } = documentFor()
    for (const [id, annual, monthly] of [['seo-content', '$300', '$600'], ['backlinks', '$600', '$1,200']]) {
      expect(optionCard(body, id)).toContain(`<p class="opt-price">${annual}</p>`)
      expect(optionCard(body, id)).toContain(monthly)
    }
    expect(body).toContain('<p class="opt-price">$100</p>')
  })

  it('keeps contact CTAs on the current host', () => {
    const { body } = documentFor()
    expect(body).toContain('href="/contact/?subject=Audit%20request"')
    expect(body).not.toMatch(/href="https:\/\/[^"]*\/contact\//)
  })

  it.each(['geo', 'web-development', 'paid-search', 'meta-ads', 'social-media-management', 'crm-management', 'ai-automation'])('keeps %s on its existing service layout', (slug) => {
    const data = pageLoad({ params: { slug }, data: serverLoad({ params: { slug } }) })
    expect(data.service).toBe(slug)
    expect(data.technicalSeo).toBeNull()
  })
})

describe('Portuguese technical SEO page', () => {
  function portugueseDocument(query = '', slug = 'technical-seo') {
    state.url = new URL(`/pt-br/servicos/${slug}/${query}`, 'https://preview.example.test')
    return render(TechnicalSeoRouteFixture, {
      props: { locale: 'pt-BR', data: { ...portuguesePageLoad({ params: { slug }, data: portugueseServerLoad({ params: { slug } }) }), serverNow: new Date(), portugueseSuggestion: null } },
    })
  }

  it('renders the Portuguese article and links to the Portuguese builder', () => {
    const { body } = portugueseDocument()
    expect(body.match(/<details(?:\s[^>]*)?>/g)).toHaveLength(5)
    expect(body).toContain('href="/pt-br/contato/?subject=Audit%20request"')
    expect(body).toContain('href="/pt-br/precos/?preselect=seo-content"')
  })

  it('shows both contract prices and the audit price in reais', () => {
    const { body } = portugueseDocument()
    for (const [id, annual, monthly] of [['seo-content', '750', '1.500'], ['backlinks', '1.500', '3.000']]) {
      expect(optionCard(body, id)).toContain(`<p class="opt-price">R$\u00A0${annual}</p>`)
      expect(optionCard(body, id)).toContain(`R$\u00A0${monthly}`)
    }
    expect(body).toContain('<p class="opt-price">R$\u00A0250</p>')
  })

  it('keeps one production canonical and all language alternates independent of query and preview host', () => {
    const { head } = portugueseDocument('?preselect=seo-content')
    expect(head.match(/rel="canonical"/g)).toHaveLength(1)
    expect(head).toContain('rel="canonical" href="https://advanceddigitalmarketingltda.com/pt-br/servicos/technical-seo/"')
    expect(head).toContain('hreflang="en-US" href="https://advanceddigitalmarketingltda.com/services/technical-seo/"')
    expect(head).toContain('hreflang="pt-BR" href="https://advanceddigitalmarketingltda.com/pt-br/servicos/technical-seo/"')
    expect(head).toContain('hreflang="x-default"')
    expect(head).not.toContain('preview.example.test')
  })

  it.each(['geo', 'web-development', 'paid-search', 'meta-ads', 'gestao-de-redes-sociais', 'gestao-de-crm', 'ai-automation'])('keeps %s on the generic Portuguese layout', (slug) => {
    const { body, head } = portugueseDocument('', slug)
    expect(portugueseServerLoad({ params: { slug } }).technicalSeo).toBeNull()
    expect(body).toContain('index-home service-page portuguese')
    expect(body).not.toContain('seo-page')
    expect(head).toContain(`rel="canonical" href="https://advanceddigitalmarketingltda.com/pt-br/servicos/${slug}/"`)
  })
})

describe('SEO service pages', () => {
  it.each(LOCALES)('link to the %s Core Web Vitals page', (locale) => {
    const technical = render(TechnicalSeoPage, { props: { locale, service: 'technical-seo', content: TECHNICAL_SEO_CONTENT_BY_LOCALE[locale] } })
    const geo = render(ServicePage, { props: { locale, service: 'geo' }, context: new Map([[SITE_MOTION, { state: { hero: 'waiting' } }]]) })
    for (const { body } of [technical, geo]) expect(body).toContain(`href="${SERVICE_ROUTES['core-web-vitals'][locale]}"`)
  })
})

describe('Portuguese GEO service refresh', () => {
  function geoDocument(locale: 'en-US' | 'pt-BR') {
    state.url = new URL('/pt-br/servicos/geo/', 'https://preview.example.test')
    return render(ServicePage, {
      props: { locale, service: 'geo' },
      context: new Map([[SITE_MOTION, { state: { hero: 'waiting' } }]]),
    })
  }

  it('renders the PT-BR scope, access and FAQ blocks', () => {
    const { body } = geoDocument('pt-BR')
    for (const id of ['geo-scope', 'geo-access', 'geo-faq']) expect(body).toContain(`id="${id}"`)
    expect(body.match(/<details(?:\s[^>]*)?>/g)).toHaveLength(4)
    expect(body).toContain('target="_blank" rel="noopener"')
    expect(body).toContain('href="/pt-br/contato/"')
    // The audit is asked for through the contact form; the retainer is bought on Pricing.
    const offers = [...body.matchAll(/<article class="opt[^>]*>[\s\S]*?<a [^>]*href="([^"]+)"/g)].map(([, href]) => href)
    expect(offers).toEqual([expect.stringMatching(/^\/pt-br\/contato\/\?subject=./), '/pt-br/precos/?preselect=geo'])
  })

  it('preserves the two GEO offers and renders no new GEO block on the English page', () => {
    const portuguese = geoDocument('pt-BR').body
    expect(portuguese).toContain('R$\u00A0250')
    expect(portuguese).toContain('R$\u00A0750')

    const english = geoDocument('en-US').body
    expect(english).not.toContain('geo-detail')
    for (const offer of ['The Citation Audit', 'Visibility Retainer']) {
      expect(english).toContain(offer)
    }
  })
})
