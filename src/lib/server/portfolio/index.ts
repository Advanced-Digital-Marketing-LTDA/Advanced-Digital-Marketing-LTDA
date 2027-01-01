import { error } from '@sveltejs/kit'
import { localeForPath, type Locale } from '../../locale'
import { resolveCopy } from '../../localized-copy'
import { PORTFOLIO_INDEX_ROUTES, portfolioProjectForPath, portfolioProjectRoutes } from '../../portfolio-routes'
import { APP_COPY } from './app-copy'
import { PORTFOLIO_INDEX_COPY } from './index-copy'
import { nextStepLink } from './next-steps'
import { picture } from './pictures'
import type { PortfolioIndexCopy, PortfolioProjectCopy } from './types'
import { WEBSITE_COPY } from './website-copy'

const PROJECT_COPY = { ...WEBSITE_COPY, ...APP_COPY }

/** The portfolio page in one language, so a visitor downloads only that copy. */
export function portfolioIndex(locale: Locale) {
  const { websites, apps, ...copy } = resolveCopy<PortfolioIndexCopy>(PORTFOLIO_INDEX_COPY, locale)
  const cards = (items: typeof websites.items) =>
    items.map(({ id, ...card }) => {
      const pictures = projectPictures(resolveCopy<PortfolioProjectCopy>(PROJECT_COPY[id], locale))
      // Cards are landscape, so a card shows the first desktop picture. Only a project without pictures has none.
      const cover = pictures.find((shot) => shot.width > shot.height)
      if (pictures.length > 0 && !cover) throw new Error(`Portfolio project ${id} has no desktop picture for its card`)
      return { ...card, href: portfolioProjectRoutes(id)[locale], cover }
    })
  return {
    ...copy,
    routes: PORTFOLIO_INDEX_ROUTES,
    websites: { ...websites, items: cards(websites.items) },
    apps: { ...apps, items: cards(apps.items) },
    next: nextStepLink('web-development', locale),
  }
}

const projectPictures = ({ pictures }: PortfolioProjectCopy) => pictures.map(({ id, alt }) => picture(id, alt))

/** The project page at a pathname, in that address's language. An unknown address answers 404. */
export function portfolioProject(pathname: string) {
  const id = portfolioProjectForPath(pathname)
  if (!id) error(404, 'Not Found')
  const locale = localeForPath(pathname)
  const copy = resolveCopy<PortfolioProjectCopy>(PROJECT_COPY[id], locale)
  return { ...copy, routes: portfolioProjectRoutes(id), pictures: projectPictures(copy), next: nextStepLink(copy.next, locale) }
}

export type PortfolioIndexPage = ReturnType<typeof portfolioIndex>
export type PortfolioProjectPage = ReturnType<typeof portfolioProject>
