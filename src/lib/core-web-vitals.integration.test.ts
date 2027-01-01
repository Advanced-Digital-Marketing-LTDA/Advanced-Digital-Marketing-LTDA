import { describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import { localeForPath, localizedPath } from './locale'
import { serviceSchema } from './service-schema'
import EnglishPage from '../routes/services/technical-seo/core-web-vitals/+page.svelte'
import { load as englishLoad } from '../routes/services/technical-seo/core-web-vitals/+page.server'
import PortuguesePage from '../routes/pt-br/servicos/technical-seo/core-web-vitals/+page.svelte'
import { load as portugueseLoad } from '../routes/pt-br/servicos/technical-seo/core-web-vitals/+page.server'

vi.mock('$app/environment', () => ({ browser: false }))

const documents = [
  { locale: 'en-US' as const, page: render(EnglishPage, { props: { data: { ...englishLoad(), serverNow: new Date() }, form: null, params: {} } }) },
  { locale: 'pt-BR' as const, page: render(PortuguesePage, { props: { data: { ...portugueseLoad(), serverNow: new Date() }, form: null, params: {} } }) },
]

describe.each(documents)('Core Web Vitals route on $locale', ({ locale, page: { head, body } }) => {
  const hrefs = [...body.matchAll(/href="([^"]+)"/g)].map(([, href]) => href)

  it('publishes its own schema once', () => {
    const blocks = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
    expect(blocks).toEqual([serviceSchema(locale, 'core-web-vitals')])
  })

  it('links only to pages in its own language', () => {
    const pages = hrefs.filter((href) => href.startsWith('/'))
    expect(pages.length).toBeGreaterThan(0)
    for (const href of pages) {
      const { pathname } = new URL(href, 'https://example.test')
      expect(localeForPath(pathname), href).toBe(locale)
      expect(localizedPath(pathname, locale), href).toBe(pathname)
    }
  })

  it('links every jump to a section of the page', () => {
    const jumps = hrefs.filter((href) => href.startsWith('#'))
    expect(jumps.length).toBeGreaterThan(0)
    for (const jump of jumps) expect(body).toContain(`id="${jump.slice(1)}"`)
  })
})
