import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { CASE_STUDY_PATHS } from './case-studies'
import { ENGLISH_ONLY_BLOG_SLUGS, LOCALE_ROUTES, LOCALES, PORTUGUESE_ONLY_BLOG_SLUGS, SERVICES_INDEX_ROUTES, SITE_ORIGIN, BLOG_PAIR_LIVE_FROM, TRANSLATED_BLOG_SLUGS, languageSwitcherPath, portugueseBlogSlug, localeForPath, localizedPath, type Locale } from './locale'
import { SERVICE_ROUTES } from './services'
import { sitemapXml } from './server/publishing'

// A day after every article's publishing date, so the sitemap lists them all and every pair links.
const ALL_LIVE = new Date('2027-01-06T12:00:00Z')
const sitemap = sitemapXml(ALL_LIVE)
const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].slice(SITE_ORIGIN.length))

const englishOnlyArticles = ENGLISH_ONLY_BLOG_SLUGS.map((slug) => `/blog/${slug}/`)
const portugueseOnlyArticles = PORTUGUESE_ONLY_BLOG_SLUGS.map((slug) => `/pt-br/blog/${slug}/`)

const otherLocale = (locale: Locale): Locale => LOCALES.find((candidate) => candidate !== locale)!

const bilingualPaths = [
  ...Object.values(LOCALE_ROUTES).flatMap((localized) => Object.values(localized)),
  ...Object.values(SERVICES_INDEX_ROUTES),
  ...Object.values(SERVICE_ROUTES).flatMap((localized) => Object.values(localized)),
  '/blog/', '/pt-br/blog/',
  ...TRANSLATED_BLOG_SLUGS.flatMap((slug) => [`/blog/${slug}/`, `/pt-br/blog/${portugueseBlogSlug(slug)}/`]),
]

describe('locale routing properties', () => {
  it.each(bilingualPaths)('round-trips %s through its counterpart', (path) => {
    const locale = localeForPath(path)
    const counterpart = localizedPath(path, otherLocale(locale), ALL_LIVE)
    expect(counterpart, path).toBeDefined()
    expect(localeForPath(counterpart!)).toBe(otherLocale(locale))
    expect(localizedPath(counterpart!, locale, ALL_LIVE)).toBe(path)
  })

  it.each([
    ['/blog/bilingual-website-seo/', '/pt-br/blog/seo-site-bilingue/'],
    ['/blog/traffic-without-qualified-leads/', '/pt-br/blog/visitas-sem-leads-qualificados/'],
    ['/blog/search-console-priorities/', '/pt-br/blog/prioridades-search-console/'],
    ['/blog/measure-seo-leads-revenue/', '/pt-br/blog/medir-seo-leads-receita/'],
  ])('pairs %s with %s', (english, portuguese) => {
    expect(localizedPath(english, 'pt-BR', ALL_LIVE)).toBe(portuguese)
    expect(localizedPath(portuguese, 'en-US', ALL_LIVE)).toBe(english)
  })

  it.each(TRANSLATED_BLOG_SLUGS.filter((slug) => BLOG_PAIR_LIVE_FROM[slug] !== undefined))('links the %s pair only from its later publishing day in São Paulo', (slug) => {
    const english = `/blog/${slug}/`
    const portuguese = `/pt-br/blog/${portugueseBlogSlug(slug)}/`
    const midnight = new Date(`${BLOG_PAIR_LIVE_FROM[slug]}T03:00:00Z`)
    const before = new Date(midnight.getTime() - 1000)
    expect(localizedPath(english, 'pt-BR', before)).toBeUndefined()
    expect(localizedPath(portuguese, 'en-US', before)).toBeUndefined()
    expect(languageSwitcherPath(english, 'pt-BR', before)).toBeUndefined()
    expect(localizedPath(english, 'pt-BR', midnight)).toBe(portuguese)
    expect(localizedPath(portuguese, 'en-US', midnight)).toBe(english)
  })

  it('never invents a Portuguese counterpart for an untranslated article', () => {
    const slug = fc.stringMatching(/^[a-z0-9]+(-[a-z0-9]+)*$/).filter((value) => ![...TRANSLATED_BLOG_SLUGS, ...TRANSLATED_BLOG_SLUGS.map(portugueseBlogSlug), ...PORTUGUESE_ONLY_BLOG_SLUGS].includes(value))
    fc.assert(fc.property(slug, (value) => {
      expect(localizedPath(`/blog/${value}/`, 'pt-BR')).toBeUndefined()
      expect(localizedPath(`/blog/${value}/`, 'en-US')).toBe(`/blog/${value}/`)
      expect(localizedPath(`/pt-br/blog/${value}/`, 'en-US')).toBeUndefined()
    }))
  })

  it.each(portugueseOnlyArticles)('keeps Portuguese-only article %s in Portuguese with no English counterpart', (path) => {
    expect(localizedPath(path, 'pt-BR')).toBe(path)
    expect(localizedPath(path, 'en-US')).toBeUndefined()
    expect(localizedPath(path.replace(/^\/pt-br/, ''), 'pt-BR')).toBeUndefined()
  })

  it.each(sitemapPaths)('lists the counterpart of sitemap page %s, or marks it English only', (path) => {
    const counterpart = localizedPath(path, otherLocale(localeForPath(path)), ALL_LIVE)
    if ([...CASE_STUDY_PATHS, ...englishOnlyArticles, ...portugueseOnlyArticles].includes(path)) {
      expect(counterpart, path).toBeUndefined()
    } else {
      expect(counterpart, path).toBeDefined()
      expect(sitemapPaths, `${path} -> ${counterpart}`).toContain(counterpart)
    }
  })
})
