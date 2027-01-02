import type { Locale } from './locale'
import { C, L, resolveCopy, type CopySource } from './localized-copy'
import { normalizePath } from './path.ts'

/** The portfolio: its main page and one page per project, in both languages. */
export const WEBSITE_IDS = ['the-lippincott-team', 'island-life-custom-pools', 'island-time-pool-care', 'taffeta-bureau', 'advanced-digital-marketing'] as const
export const APP_IDS = ['moderaty', 'youtube-comment-finder', 'seo-research', 'crm-with-texting', 'test-lock'] as const
export type WebsiteId = (typeof WEBSITE_IDS)[number]
export type AppId = (typeof APP_IDS)[number]
export type PortfolioProjectId = WebsiteId | AppId

export const PORTFOLIO_PROJECT_IDS: readonly PortfolioProjectId[] = [...WEBSITE_IDS, ...APP_IDS]

export const PORTFOLIO_INDEX_ROUTES: Record<Locale, string> = { 'en-US': '/portfolio/', 'pt-BR': '/pt-br/portfolio/' }

const PROJECT_SLUGS: CopySource<Record<PortfolioProjectId, string>> = {
  'the-lippincott-team': C('the-lippincott-team'),
  'island-life-custom-pools': C('island-life-custom-pools'),
  'island-time-pool-care': C('island-time-pool-care'),
  'taffeta-bureau': C('taffeta-bureau'),
  'advanced-digital-marketing': C('advanced-digital-marketing'),
  moderaty: C('moderaty'),
  'youtube-comment-finder': C('youtube-comment-finder'),
  'seo-research': C('seo-research'),
  'crm-with-texting': L('crm-with-texting', 'crm-com-mensagens'),
  'test-lock': C('test-lock'),
}

/** Both addresses of a project page. */
export function portfolioProjectRoutes(id: PortfolioProjectId): Record<Locale, string> {
  const route = (locale: Locale): string => `${PORTFOLIO_INDEX_ROUTES[locale]}${resolveCopy<string>(PROJECT_SLUGS[id], locale)}/`
  return { 'en-US': route('en-US'), 'pt-BR': route('pt-BR') }
}

/** The project published at a pathname, if any. */
export function portfolioProjectForPath(pathname: string): PortfolioProjectId | undefined {
  const path = `${normalizePath(pathname)}/`
  return PORTFOLIO_PROJECT_IDS.find((id) => Object.values(portfolioProjectRoutes(id)).includes(path))
}

/** Both addresses of the portfolio page at a pathname, if it is one. */
export function portfolioRoutesForPath(pathname: string): Record<Locale, string> | undefined {
  if (Object.values(PORTFOLIO_INDEX_ROUTES).includes(`${normalizePath(pathname)}/`)) return PORTFOLIO_INDEX_ROUTES
  const project = portfolioProjectForPath(pathname)
  return project && portfolioProjectRoutes(project)
}

const PORTFOLIO_LABEL = L('Portfolio', 'Portfólio')

/** Menu entry. It sits beside the case studies and stays out of the footer. */
export function portfolioNavItem(locale: Locale): { to: string; label: string; jp: string } {
  return { to: PORTFOLIO_INDEX_ROUTES[locale], label: resolveCopy<string>(PORTFOLIO_LABEL, locale), jp: '実作' }
}
