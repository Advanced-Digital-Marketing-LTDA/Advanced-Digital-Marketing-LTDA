import { describe, expect, it } from 'vitest'
import { absoluteUrl, blogPathForPath, decideLocaleRequest, isCheckoutPath, languageSwitcherPath, languageSwitchQuery, LOCALE_ROUTES, localeForPath, localizedPath, navigationForLocale, portugueseSuggestion, portugueseSuggestionCountry } from './locale'

describe('locale routes', () => {
  it.each(['/blog/english-only-article/'])(
    'distinguishes an unavailable translation from an unknown route for %s', (path) => {
      expect(languageSwitcherPath(path, 'en-US')).toBe(path)
      expect(languageSwitcherPath(path, 'pt-BR')).toBeUndefined()
    },
  )

  it.each(['/unknown/', '/blogs/', '/blog-archive/', '/blogroll/'])(
    'keeps the existing homepage destinations for unknown route %s', (path) => {
      expect(languageSwitcherPath(path, 'en-US')).toBe('/')
      expect(languageSwitcherPath(path, 'pt-BR')).toBe('/pt-br/')
    },
  )

  it.each([
    ['/pricing/', '/pt-br/precos/'],
    ['/terms/', '/pt-br/termos/'],
    ['/privacy/', '/pt-br/privacidade/'],
  ])('switches language between %s and %s', (english, portuguese) => {
    expect(languageSwitcherPath(english, 'pt-BR')).toBe(portuguese)
    expect(languageSwitcherPath(portuguese, 'en-US')).toBe(english)
  })

  it('keeps the ticked service, and nothing else, when switching language on Pricing', () => {
    const query = (path: string) => languageSwitchQuery(new URL(path, 'https://example.test'))
    expect(query('/pricing/?preselect=geo&utm_source=x')).toBe('?preselect=geo')
    expect(query('/pt-br/precos/?preselect=geo')).toBe('?preselect=geo')
    expect(query('/pricing/')).toBe('')
    expect(query('/services/geo/?preselect=geo')).toBe('')
  })

  it('uses equivalent bilingual destinations before any homepage fallback', () => {
    expect(languageSwitcherPath('/about/', 'pt-BR')).toBe('/pt-br/sobre/')
    expect(languageSwitcherPath('/pt-br/servicos/technical-seo/', 'en-US')).toBe('/services/technical-seo/')
  })

  it.each(['/blogs/', '/blog-archive/', '/blogroll/'])(
    'does not classify the look-alike prefix %s as a blog route', (path) => {
      expect(blogPathForPath(path)).toBeUndefined()
      expect(localizedPath(path, 'en-US')).toBeUndefined()
      expect(localizedPath(path, 'pt-BR')).toBeUndefined()
    },
  )

  it.each(['/blog/english-only-article', '/blog/english-only-article/'])(
    'keeps %s English-only without inventing a Portuguese equivalent', (path) => {
      expect(localizedPath(path, 'en-US')).toBe(`${path.replace(/\/$/, '')}/`)
      expect(localizedPath(path, 'pt-BR')).toBeUndefined()
      expect(localeForPath(path)).toBe('en-US')
      expect(decideLocaleRequest({ method: 'GET', pathname: path, search: '?utm_source=synthetic', language: 'pt-BR' }))
        .toEqual({ type: 'next' })
    },
  )

  it('links Portuguese navigation to its localized blog index', () => {
    expect(navigationForLocale('pt-BR').find(({ to }) => to === '/pt-br/blog/')?.label).toBe('Blog')
    expect(navigationForLocale('en-US').find(({ to }) => to === '/blog/')?.label).toBe('Blog')
  })

  it('maps the blog index and translated review between languages', () => {
    for (const path of ['/blog', '/blog/']) expect(localizedPath(path, 'pt-BR')).toBe('/pt-br/blog/')
    expect(localizedPath('/blog/paperclip-review-coolify-codex/', 'pt-BR')).toBe('/pt-br/blog/paperclip-review-coolify-codex/')
    expect(localizedPath('/pt-br/blog/paperclip-review-coolify-codex/', 'en-US')).toBe('/blog/paperclip-review-coolify-codex/')
  })

  it('maps every existing public page to its Brazilian Portuguese counterpart', () => {
    expect(localizedPath('/', 'pt-BR')).toBe('/pt-br/')
    expect(localizedPath('/about/', 'pt-BR')).toBe('/pt-br/sobre/')
    expect(localizedPath('/pt-br/contato/', 'en-US')).toBe('/contact/')
    expect(localeForPath('/pt-br/sobre/')).toBe('pt-BR')
    expect(absoluteUrl(LOCALE_ROUTES.home['en-US'])).toBe('https://advanceddigitalmarketingltda.com/')
    expect(absoluteUrl(LOCALE_ROUTES.home['pt-BR'])).toBe('https://advanceddigitalmarketingltda.com/pt-br/')
  })

  it('converts service index paths between locales', () => {
    expect(localizedPath('/services/', 'pt-BR')).toBe('/pt-br/servicos/')
    expect(localizedPath('/pt-br/servicos/', 'en-US')).toBe('/services/')
  })

  it('converts service detail paths between locales', () => {
    expect(localizedPath('/services/paid-search/', 'pt-BR')).toBe('/pt-br/servicos/paid-search/')
    expect(localizedPath('/pt-br/servicos/paid-search/', 'en-US')).toBe('/services/paid-search/')
    expect(localizedPath('/pt-br/servicos/technical-seo/', 'en-US')).toBe('/services/technical-seo/')
  })

  it('flags checkout routes so the language switcher can hide on them', () => {
    expect(isCheckoutPath('/pt-br/checkout/complete/')).toBe(true)
    expect(isCheckoutPath('/pt-br/checkout/complete?session_id=cs_test_123')).toBe(true)
    expect(isCheckoutPath('/')).toBe(false)
    expect(isCheckoutPath('/pt-br/')).toBe(false)
    expect(isCheckoutPath('/pt-br/contato/')).toBe(false)
    expect(isCheckoutPath('/services/paid-search/')).toBe(false)
  })
})

describe('homepage locale decisions', () => {
  it('honors a Portuguese preference on the homepage and keeps tracking parameters', () => {
    expect(
      decideLocaleRequest({
        method: 'GET',
        pathname: '/',
        search: '?utm_source=campaign',
        language: 'pt-BR',
      }),
    ).toEqual({ type: 'redirect', location: '/pt-br/?utm_source=campaign' })
  })

  it.each([
    ['GET', '/', undefined],
    ['GET', '/', 'en-US'],
    ['POST', '/', 'pt-BR'],
    ['GET', '/about/', 'pt-BR'],
    ['GET', '/services/paid-search/', 'pt-BR'],
    ['GET', '/pt-br/', 'pt-BR'],
  ])('does not redirect %s %s with language %s', (method, pathname, language) => {
    expect(decideLocaleRequest({ method, pathname, search: '', language })).toEqual({ type: 'next' })
  })
})

describe('Portuguese suggestion', () => {
  it.each([
    ['BR', 'BR'],
    ['PT', 'PT'],
    ['US', null],
    [undefined, null],
  ])('for country %s is %s', (country, expected) => {
    expect(portugueseSuggestionCountry(country)).toBe(expected)
  })

  it.each([
    ['BR', '', 'BR'],
    ['PT', '', 'PT'],
    ['BR', 'a=1; language=pt-BR', 'BR'],
    ['BR', 'language=en-US', null],
    ['PT', 'a=1; language=en-US; b=2', null],
    ['BR', 'other_language=en-US', 'BR'],
    [null, 'language=pt-BR', null],
  ])('for page data %s and cookies "%s" shows %s', (country, cookies, expected) => {
    expect(portugueseSuggestion({ portugueseSuggestion: country }, cookies)).toBe(expected)
  })

  it.each([{}, { portugueseSuggestion: 'US' }])('throws on missing or unexpected page data: %o', (data) => {
    expect(() => portugueseSuggestion(data, '')).toThrow('portugueseSuggestion')
  })
})
