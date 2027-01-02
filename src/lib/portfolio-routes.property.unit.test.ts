import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { decideLocaleRequest, LOCALES, localeForPath, localizedPath, SITE_ORIGIN } from './locale'
import { PORTFOLIO_INDEX_ROUTES, PORTFOLIO_PROJECT_IDS, portfolioNavItem, portfolioProjectForPath, portfolioProjectRoutes, portfolioRoutesForPath } from './portfolio-routes'
import { portfolioIndex, portfolioProject } from './server/portfolio'

const project = fc.constantFrom(...PORTFOLIO_PROJECT_IDS)
const locale = fc.constantFrom(...LOCALES)
const slashes = fc.nat({ max: 20 }).map((count) => '/'.repeat(count))
const pageRoutes = fc.oneof(fc.constant(PORTFOLIO_INDEX_ROUTES), project.map(portfolioProjectRoutes))
const withoutSlash = (path: string) => path.replace(/\/$/, '')

describe('portfolio routes', () => {
  it('finds a project from either of its addresses, however many slashes end it', () => {
    fc.assert(fc.property(project, locale, slashes, (id, on, end) => {
      expect(portfolioProjectForPath(`${withoutSlash(portfolioProjectRoutes(id)[on])}${end}`)).toBe(id)
    }))
  })

  it('leads from any portfolio page to the same page in the chosen language', () => {
    fc.assert(fc.property(pageRoutes, locale, locale, (routes, from, to) => {
      const destination = localizedPath(routes[from], to)
      expect(destination).toBe(routes[to])
      expect(localeForPath(destination!)).toBe(to)
      expect(localeForPath(portfolioNavItem(to).to)).toBe(to)
    }))
  })

  it('offers Portuguese on English portfolio pages to visitors in Brazil only', () => {
    const country = fc.stringMatching(/^[A-Z]{2}$/).filter((code) => code !== 'BR')
    fc.assert(fc.property(pageRoutes, country, (routes, elsewhere) => {
      const request = { method: 'GET', pathname: routes['en-US'], search: '' }
      expect(decideLocaleRequest({ ...request, country: 'BR' })).toEqual({ type: 'next', geoBr: true })
      expect(decideLocaleRequest({ ...request, country: elsewhere })).toEqual({ type: 'next', geoBr: false })
    }))
  })
})

describe('portfolio pages', () => {
  it('serves different copy for every project and language, in the language of its address', () => {
    const address = fc.record({ id: project, on: locale })
    fc.assert(fc.property(address, address, (one, other) => {
      const [page, otherPage] = [one, other].map(({ id, on }) => portfolioProject(portfolioProjectRoutes(id)[on]))
      expect(page.routes).toEqual(portfolioProjectRoutes(one.id))
      const next = new URL(page.closing.next.href, SITE_ORIGIN).pathname
      expect(localizedPath(next, one.on)).toBe(next)
      expect(page.description === otherPage.description).toBe(one.id === other.id && one.on === other.on)
    }), { numRuns: 1000 })
    expect(new Set(LOCALES.map((on) => portfolioIndex(on).description)).size).toBe(LOCALES.length)
  })

  it('offers each picture at the widths its files have, and ends on the widest', () => {
    fc.assert(fc.property(project, locale, (id, on) => {
      for (const { src, srcset } of portfolioProject(portfolioProjectRoutes(id)[on]).pictures) {
        const files = srcset.split(', ').map((entry) => entry.split(' '))
        for (const [file, size] of files) expect(file).toContain(`-${parseInt(size)}.`)
        expect(src).toBe(files.toSorted((a, b) => parseInt(a[1]) - parseInt(b[1])).at(-1)![0])
      }
    }))
  })

  it('links each project from the portfolio page exactly once', () => {
    fc.assert(fc.property(locale, (on) => {
      const { websites, apps } = portfolioIndex(on)
      const linked = [...websites.items, ...apps.items].map((card) => card.href)
      for (const { href, cover } of [...websites.items, ...apps.items]) {
        expect(cover !== undefined).toBe(portfolioProject(href).pictures.some((shot) => shot.width > shot.height))
      }
      expect([...linked].sort()).toEqual(PORTFOLIO_PROJECT_IDS.map((id) => portfolioProjectRoutes(id)[on]).sort())
    }))
  })

  it('answers 404 for any address that is not a project in that language', () => {
    const slug = fc.oneof(fc.stringMatching(/^[a-z0-9]+(-[a-z0-9]+)*$/), fc.constantFrom(...PORTFOLIO_PROJECT_IDS.flatMap((id) => Object.values(portfolioProjectRoutes(id)).map((route) => route.split('/').at(-2)!))))
    fc.assert(fc.property(slug, locale, (value, on) => {
      const path = `${PORTFOLIO_INDEX_ROUTES[on]}${value}/`
      fc.pre(!PORTFOLIO_PROJECT_IDS.some((id) => portfolioProjectRoutes(id)[on] === path))
      expect(() => portfolioProject(path)).toThrow(expect.objectContaining({ status: 404 }))
      expect(portfolioRoutesForPath(path)).toBeUndefined()
    }), { numRuns: 1000 })
  })
})
