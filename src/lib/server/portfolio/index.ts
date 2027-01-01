import { error } from '@sveltejs/kit'
import { localeForPath, type Locale } from '../../locale'
import { PORTFOLIO_INDEX_ROUTES, PORTFOLIO_PROJECT_IDS, portfolioProjectForPath, portfolioProjectRoutes } from '../../portfolio-routes'
import { portfolioCopy, single, type CopyPart } from './copy'
import { picture } from './pictures'

/** A project's card on the portfolio page; its link names the project. */
function projectCard(card: CopyPart, locale: Locale) {
  const link = single(card.links, `link on the ${card.heading} card`)
  const id = single(PORTFOLIO_PROJECT_IDS.filter((project) => project === link.href), `project named ${link.href}`)
  const pictures = portfolioCopy(id, locale).opening.pictures.map(picture)
  // Cards are landscape, so a card shows the first desktop picture. Only a project without pictures has none.
  const cover = pictures.find((shot) => shot.width > shot.height)
  if (pictures.length > 0 && !cover) throw new Error(`Portfolio project ${id} has no desktop picture for its card`)
  return { name: card.heading, copy: card.copy, link: link.label, href: portfolioProjectRoutes(id)[locale], cover }
}

/** The portfolio page in one language, so a visitor downloads only that copy. */
export function portfolioIndex(locale: Locale) {
  const { opening, parts, ...page } = portfolioCopy('index', locale)
  const [websites, apps, inDevelopment, questions] = parts
  const projects = ({ heading, parts: cards }: CopyPart) => ({ heading, items: cards.map((card) => projectCard(card, locale)) })
  return { ...page, routes: PORTFOLIO_INDEX_ROUTES, buttons: opening.links, websites: projects(websites), apps: projects(apps), inDevelopment, questions }
}

/** The project page at a pathname, in that address's language. An unknown address answers 404. */
export function portfolioProject(pathname: string) {
  const id = portfolioProjectForPath(pathname)
  if (!id) error(404, 'Not Found')
  const { opening, parts, ...page } = portfolioCopy(id, localeForPath(pathname))
  return { ...page, routes: portfolioProjectRoutes(id), visit: opening.links, glance: opening.points, pictures: opening.pictures.map(picture), sections: parts }
}

export type PortfolioIndexPage = ReturnType<typeof portfolioIndex>
export type PortfolioProjectPage = ReturnType<typeof portfolioProject>
