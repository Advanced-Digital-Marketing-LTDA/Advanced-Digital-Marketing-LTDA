import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { createServer } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PAGE_META, LOCALE_ROUTES, LOCALES, SERVICES_INDEX_META, SERVICES_INDEX_ROUTES, SITE_ORIGIN, CHROME_COPY, PORTUGUESE_ONLY_BLOG_SLUGS, TRANSLATED_BLOG_SLUGS, localizedPath, portugueseBlogSlug } from './locale'
import { PORTFOLIO_INDEX_ROUTES, PORTFOLIO_PROJECT_IDS, portfolioProjectRoutes } from './portfolio-routes'
import { SERVICE_META, SERVICE_ROUTES } from './services'
import { BLOG_ARTICLES, PT_BLOG_ARTICLES } from './server/blog'
import { portfolioIndex, portfolioProject } from './server/portfolio'
import { articleUrl, publishedArticles } from './server/publishing'

// The dev server publishes by today's date, so the checks follow the same schedule.
const NOW = new Date()
const LIVE_ARTICLES = publishedArticles(BLOG_ARTICLES, NOW)
const LIVE_PT_SLUGS = new Set(publishedArticles(PT_BLOG_ARTICLES, NOW).map((article) => article.slug))
// A pair links once both of its articles are live, so an English article can stand alone for a few days.
const LIVE_TRANSLATED_SLUGS = TRANSLATED_BLOG_SLUGS.filter((slug) => LIVE_ARTICLES.some((article) => article.slug === slug) && localizedPath(`/blog/${slug}/`, 'pt-BR', NOW) !== undefined)
const UPCOMING_ARTICLES = [...BLOG_ARTICLES, ...PT_BLOG_ARTICLES].filter((article) => !publishedArticles([article], NOW).length)

const host = '127.0.0.1'
let origin: string = process.env.PAGE_TITLES_BASE_URL ?? ''
const routes = [
  ...Object.entries(LOCALE_ROUTES).flatMap(([page, localized]) =>
    Object.entries(localized).map(([locale, path]) => ({
      path,
      title: PAGE_META[locale as keyof typeof PAGE_META][page as keyof typeof PAGE_META['en-US']].title,
    })),
  ),
  ...Object.entries(SERVICES_INDEX_ROUTES).map(([locale, path]) => ({
    path,
    title: SERVICES_INDEX_META[locale as keyof typeof SERVICES_INDEX_META].title,
  })),
  ...Object.entries(SERVICE_ROUTES).flatMap(([service, localized]) =>
    Object.entries(localized).map(([locale, path]) => ({
      path,
      title: SERVICE_META[locale as keyof typeof SERVICE_META][service as keyof typeof SERVICE_META['en-US']].title,
    })),
  ),
  ...LOCALES.map((locale) => ({ path: PORTFOLIO_INDEX_ROUTES[locale], title: portfolioIndex(locale).title })),
  ...PORTFOLIO_PROJECT_IDS.flatMap((id) => Object.values(portfolioProjectRoutes(id)).map((path) => ({ path, title: portfolioProject(path).title }))),
  { path: '/blog/', title: 'Blog | Advanced Digital Marketing LTDA' },
  ...LIVE_ARTICLES.map((article) => ({
    path: `/blog/${article.slug}/`,
    title: `${article.metaTitle} | ${article.category === 'Review' ? 'ADM' : 'Advanced Digital Marketing LTDA'}`,
  })),
  { path: '/contact/verify/', title: PAGE_META['en-US'].contact.title },
  { path: '/pt-br/contato/verificar/', title: PAGE_META['pt-BR'].contact.title },
  { path: '/checkout/complete/', title: 'Payment result | Advanced Digital Marketing LTDA' },
  { path: '/pt-br/checkout/complete/', title: 'Pagamento | Advanced Digital Marketing LTDA' },
]

let server: ChildProcessWithoutNullStreams
let serverOutput = ''

async function ephemeralPort(): Promise<number> {
  const reservation = createServer()
  await new Promise<void>((resolve, reject) => {
    reservation.once('error', reject)
    reservation.listen(0, host, resolve)
  })

  const address = reservation.address()
  if (!address || typeof address === 'string') {
    throw new Error('Could not determine the reserved Vite port')
  }

  await new Promise<void>((resolve, reject) => {
    reservation.close((error) => error ? reject(error) : resolve())
  })
  return address.port
}

beforeAll(async () => {
  if (process.env.PAGE_TITLES_BASE_URL) return
  const port = await ephemeralPort()
  origin = `http://${host}:${port}`
  server = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', 'dev', '--host', host, '--port', String(port), '--strictPort'],
    {
      cwd: process.cwd(),
      stdio: 'pipe',
      // Reproduce forced-color CI output while keeping Vite's ready URL parseable.
      env: { ...process.env, CI: 'true', FORCE_COLOR: '1', NO_COLOR: '1' },
    },
  )
  server.stdout.on('data', (chunk: Buffer) => { serverOutput += chunk.toString() })
  server.stderr.on('data', (chunk: Buffer) => { serverOutput += chunk.toString() })

  for (let attempt = 0; attempt < 200; attempt++) {
    if (server.exitCode !== null) throw new Error(`Vite stopped before startup:\n${serverOutput}`)
    // Only this child process can produce the Vite ready line for its assigned URL.
    if (serverOutput.includes('ready in') && serverOutput.includes(`${origin}/`)) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  throw new Error(`Vite did not become ready:\n${serverOutput}`)
}, 30_000)

afterAll(() => {
  server?.kill('SIGTERM')
})

async function page(path: string) {
  const response = await fetch(new URL(path, origin))
  return { response, html: await response.text() }
}

function titles(html: string): string[] {
  return [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(([, title]) =>
    title.replace(/&amp;/g, '&').trim(),
  )
}

function documentHead(html: string): string {
  const match = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html)
  if (!match) throw new Error('Rendered document has no head element')
  return match[1]
}

function canonicalHref(head: string): string {
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)]
    .map(([element]) => element)
    .find((element) => /\brel="canonical"/i.test(element))
  if (!canonical) throw new Error('Rendered document has no canonical link')

  const href = /\bhref="([^"]*)"/i.exec(canonical)
  if (!href) throw new Error('Canonical link has no href')
  return href[1]
}

describe('rendered page titles', () => {
  it.each([
    ...LIVE_ARTICLES.filter((article) => !LIVE_TRANSLATED_SLUGS.includes(article.slug))
      .map((article) => ({ path: `/blog/${article.slug}/`, query: '?utm_source=synthetic', lang: /<html lang="en(?:-US)?"/, own: 'en-US', other: 'pt-BR' })),
    ...PORTUGUESE_ONLY_BLOG_SLUGS.filter((slug) => LIVE_PT_SLUGS.has(slug))
      .map((slug) => ({ path: `/pt-br/blog/${slug}/`, query: '', lang: /<html lang="pt-BR"/, own: 'pt-BR', other: 'en-US' })),
  ])(
    'keeps $path in its only language with its original canonical and no false alternate', async ({ path, query, lang, own, other }) => {
      const { response, html } = await page(`${path}${query}`)
      const head = documentHead(html)
      expect(response.status).toBe(200)
      expect(html).toMatch(lang)
      expect(canonicalHref(head)).toBe(`${SITE_ORIGIN}${path}`)
      expect(head).not.toContain('rel="alternate"')
      const switchers = [...html.matchAll(/<nav class="language-switcher"[^>]*>([\s\S]*?)<\/nav>/g)]
      expect(switchers).toHaveLength(1)
      expect(switchers[0][1]).toContain(`href="${path}" hreflang="${own}"`)
      expect(switchers[0][1]).not.toContain(`hreflang="${other}"`)
    }, 15_000,
  )

  it.each(['/blog/', ...LIVE_TRANSLATED_SLUGS.map((slug) => `/blog/${slug}/`)])('renders matching Portuguese alternate for %s', async (path) => {
    const slug = path.slice('/blog/'.length).replace(/\/$/, '')
    const portuguese = slug ? `/pt-br/blog/${portugueseBlogSlug(slug)}/` : '/pt-br/blog/'
    for (const localized of [path, portuguese]) {
      const { response, html } = await page(localized)
      const head = documentHead(html)
      expect(response.status).toBe(200)
      expect(canonicalHref(head)).toBe(`${SITE_ORIGIN}${localized}`)
      expect(head).toContain(`hreflang="en-US" href="${SITE_ORIGIN}${path}"`)
      expect(head).toContain(`hreflang="pt-BR" href="${SITE_ORIGIN}${portuguese}"`)
      expect(html).toContain(`href="${portuguese}" hreflang="pt-BR"`)
    }
  }, 15_000)

  it.each(routes)('renders one appropriate title and preserves the canonical for $path', async ({ path, title }) => {
    const { response, html } = await page(path)
    const head = documentHead(html)
    expect(response.status).toBe(200)
    expect(titles(head)).toEqual([title])
    expect(head.match(/rel="canonical"/g)).toHaveLength(1)
    expect(canonicalHref(head)).toBe(`${SITE_ORIGIN}${path}`)
  }, 15_000)

  it.each(LIVE_ARTICLES)('renders article metadata and body for $slug', async (article) => {
    const { response, html } = await page(`/blog/${article.slug}/`)
    const head = documentHead(html)
    expect(response.status).toBe(200)
    const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(head)
    expect(json).not.toBeNull()
    const schema = JSON.parse(json![1])
    expect(schema['@type']).toBe('BlogPosting')
    expect(schema.headline).toBe(article.title)
    expect(schema.author).toMatchObject({ '@type': 'Person', name: 'Andrew Philip Weilbacher' })
    expect(schema.publisher.name).toBe('Advanced Digital Marketing LTDA')
    expect(schema.datePublished).toBe(article.published)
    expect(schema.dateModified).toBe(article.updated)
    expect(schema).not.toHaveProperty('reviewRating')
    expect(head).toContain(`property="og:image" content="${SITE_ORIGIN}/favicon.png"`)
    expect(html).toContain(article.category)
    expect(html).not.toContain('Publishing Appendix')
    if (article.category === 'Review') {
      expect(html.match(/<h1\b/g)).toHaveLength(1)
    }
  }, 15_000)

  it('answers 404 for every article before its publishing day', async () => {
    for (const article of UPCOMING_ARTICLES) {
      const { response } = await page(new URL(articleUrl(article)).pathname)
      expect(response.status, article.slug).toBe(404)
    }
  }, 30_000)

  it('renders one error title without a canonical for an unknown route', async () => {
    const { response, html } = await page('/missing-title-regression/')
    const head = documentHead(html)
    expect(response.status).toBe(404)
    expect(titles(head)).toEqual(['404 | Advanced Digital Marketing LTDA'])
    expect(head).not.toContain('rel="canonical"')
    expect(head).toContain('<meta name="robots" content="noindex"')
  })

  it.each([
    { path: '/missing/', links: ['/', '/services/', '/contact/'] },
    { path: '/pt-br/missing/', links: ['/pt-br/', '/pt-br/servicos/', '/pt-br/contato/'] },
  ])('leads out of $path to pages in its language', async ({ path, links }) => {
    const { response, html } = await page(path)
    expect(response.status).toBe(404)
    const hero = /<section class="hero[\s\S]*?<\/section>/.exec(html)![0]
    expect([...hero.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(links)
  })
})

describe('rendered accessibility navigation', () => {
  it.each([
    { path: '/', locale: 'en-US' as const, contact: '/contact/', service: SERVICE_ROUTES['technical-seo']['en-US'] },
    { path: '/pt-br/', locale: 'pt-BR' as const, contact: '/pt-br/contato/', service: SERVICE_ROUTES['technical-seo']['pt-BR'] },
  ])('links the localized skip and no-JavaScript navigation to usable destinations on $path', async ({ path, locale, contact, service }) => {
    const { response, html } = await page(path)
    let rendered = html
    let previous: string
    do {
      previous = rendered
      rendered = rendered.replace(/<!--[\s\S]*?-->/g, '')
    } while (rendered !== previous)
    const fallback = /<div class="editorial-mobile-fallback">([\s\S]*?)<\/div>/i.exec(rendered)?.[1]

    expect(response.status).toBe(200)
    expect(rendered).toContain(`<a class="skip-link" href="#main-content">${CHROME_COPY[locale].skipToContent}</a>`)
    expect(rendered).toMatch(/<main\b[^>]*\bid="main-content"[^>]*\btabindex="-1"/)
    expect(fallback).toBeDefined()
    expect(fallback).toContain(`<nav aria-label="${CHROME_COPY[locale].navigationLabel}">`)

    const fallbackHrefs = [...fallback!.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)].map(([, href]) => href)
    expect(fallbackHrefs.length).toBeGreaterThan(0)
    expect(fallbackHrefs).toContain(contact)
    expect(fallbackHrefs).toContain(service)
    expect(
      fallbackHrefs.every((href) => {
        const normalized = href.trim().toLowerCase()
        return !(
          normalized.startsWith('javascript:') ||
          normalized.startsWith('data:') ||
          normalized.startsWith('vbscript:')
        )
      }),
    ).toBe(true)
  }, 15_000)
})
