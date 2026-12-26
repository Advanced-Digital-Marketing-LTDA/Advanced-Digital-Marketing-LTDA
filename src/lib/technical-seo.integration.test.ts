import { describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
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
    props: { data: { ...pageLoad({ params: { slug: 'technical-seo' }, data: serverLoad({ params: { slug: 'technical-seo' } }) }), serverNow: new Date() } },
  })
}

function selectedServices(body: string) {
  return [...body.matchAll(/<label class="sub-check">(.*?)<\/label>/gs)]
    .filter(([, label]) => /<input[^>]*\schecked(?:[\s>]|=)/.test(label))
    .map(([, label]) => label.match(/<b>([^<]+)<\/b>/)?.[1])
}

function monthlyTotal(body: string) {
  return body.match(/<div class="sub-total"[^>]*>\s*<span>Monthly total<\/span>\s*<b>(\$[\d,.]+)<small>\/mo<\/small><\/b>/)?.[1]
}

function optionCard(body: string, preselect: string) {
  return body.match(/<article class="opt[^\"]*">[\s\S]*?<\/article>/g)?.find((card) => card.includes(`?preselect=${preselect}#subscribe`))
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

  it('shows both contract prices and links each option to its checkout', () => {
    const { body } = documentFor()
    for (const id of ['seo-content', 'backlinks']) {
      expect(optionCard(body, id)).toContain('<p class="opt-price">$300</p>')
      expect(optionCard(body, id)).toContain('$400')
    }
    expect(body).toContain('<p class="opt-price">$100</p>')
    expect(body).toContain('id="subscribe"')
  })

  it('keeps contact CTAs on the current host', () => {
    const { body } = documentFor()
    expect(body).toContain('href="/contact/?subject=Audit%20request"')
    expect(body).not.toMatch(/href="https:\/\/[^"]*\/contact\//)
  })

  it.each([
    { id: 'seo-content', name: 'SEO Content', total: '$300' },
    { id: 'backlinks', name: 'Backlinks', total: '$300' },
  ])('selects only the requested recurring option $id', ({ id, name, total }) => {
    const { body } = documentFor(`?preselect=${id}#subscribe`)
    expect(selectedServices(body)).toEqual([name])
    expect(monthlyTotal(body)).toBe(total)
  })

  it('uses the existing default package for an invalid preselect', () => {
    const { body } = documentFor('?preselect=invalid')
    expect(selectedServices(body)).toEqual(['SEO Content', 'Backlinks'])
    expect(monthlyTotal(body)).toBe('$600')
  })

  it.each(['geo', 'web-development', 'paid-search', 'meta-ads', 'ai-automation'])('keeps %s on its existing service layout', (slug) => {
    const data = pageLoad({ params: { slug }, data: serverLoad({ params: { slug } }) })
    expect(data.service).toBe(slug)
    expect(data.technicalSeo).toBeNull()
  })
})

describe('Portuguese technical SEO page', () => {
  function portugueseDocument(query = '', slug = 'technical-seo') {
    state.url = new URL(`/pt-br/servicos/${slug}/${query}`, 'https://preview.example.test')
    return render(TechnicalSeoRouteFixture, {
      props: { locale: 'pt-BR', data: { ...portuguesePageLoad({ params: { slug }, data: portugueseServerLoad({ params: { slug } }) }), serverNow: new Date() } },
    })
  }

  it('renders the Portuguese article and checkout', () => {
    const { body } = portugueseDocument()
    expect(body.match(/<details(?:\s[^>]*)?>/g)).toHaveLength(5)
    expect(body).toContain('href="/pt-br/contato/?subject=Audit%20request"')
    expect(body).toContain('Assinar com Stripe')
    expect(body).not.toContain('Subscribe with Stripe')
  })

  it('shows both contract prices and the audit price in reais', () => {
    const { body } = portugueseDocument('?preselect=seo-content')
    for (const id of ['seo-content', 'backlinks']) {
      expect(optionCard(body, id)).toContain('<p class="opt-price">R$\u00A0750</p>')
      expect(optionCard(body, id)).toContain('R$\u00A01.000')
    }
    expect(body).toContain('<p class="opt-price">R$\u00A0250</p>')
  })

  it('keeps one production canonical and all language alternates independent of query and preview host', () => {
    const { head } = portugueseDocument('?preselect=seo-content#subscribe')
    expect(head.match(/rel="canonical"/g)).toHaveLength(1)
    expect(head).toContain('rel="canonical" href="https://advanceddigitalmarketingltda.com/pt-br/servicos/technical-seo/"')
    expect(head).toContain('hreflang="en-US" href="https://advanceddigitalmarketingltda.com/services/technical-seo/"')
    expect(head).toContain('hreflang="pt-BR" href="https://advanceddigitalmarketingltda.com/pt-br/servicos/technical-seo/"')
    expect(head).toContain('hreflang="x-default"')
    expect(head).not.toContain('preview.example.test')
  })

  it.each([
    { query: '?preselect=seo-content', names: ['Conteúdo SEO'], total: 'R$\u00A0750' },
    { query: '?preselect=backlinks', names: ['Backlinks'], total: 'R$\u00A0750' },
    { query: '', names: ['Conteúdo SEO', 'Backlinks'], total: 'R$\u00A01.500' },
    { query: '?preselect=meta-ads', names: ['Conteúdo SEO', 'Backlinks'], total: 'R$\u00A01.500' },
  ])('preserves selection and the checkout total in reais for $query', ({ query, names, total }) => {
    const { body } = portugueseDocument(query)
    expect(selectedServices(body)).toEqual(names)
    expect(body).toContain('<span>Total mensal</span> <b>' + total + '<small>/mês</small>')
  })

  it.each(['geo', 'web-development', 'paid-search', 'meta-ads', 'ai-automation'])('keeps %s on the generic Portuguese layout', (slug) => {
    const { body, head } = portugueseDocument('', slug)
    expect(portugueseServerLoad({ params: { slug } }).technicalSeo).toBeNull()
    expect(body).toContain('index-home service-page portuguese')
    expect(body).not.toContain('seo-page')
    expect(head).toContain(`rel="canonical" href="https://advanceddigitalmarketingltda.com/pt-br/servicos/${slug}/"`)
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
