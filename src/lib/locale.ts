import { L, resolveCopy } from './localized-copy'
import { INQUIRY_CTA } from './common-copy'

export const SITE_ORIGIN = 'https://advanceddigitalmarketingltda.com'

export const LOCALES = ['en-US', 'pt-BR'] as const
export type Locale = (typeof LOCALES)[number]

export const PAGE_IDS = ['home', 'pricing', 'about', 'contact'] as const
export type PageId = (typeof PAGE_IDS)[number]

export const LOCALE_ROUTES: Record<PageId, Record<Locale, string>> = {
  home: { 'en-US': '/', 'pt-BR': '/pt-br/' },
  pricing: { 'en-US': '/pricing/', 'pt-BR': '/pt-br/precos/' },
  about: { 'en-US': '/about/', 'pt-BR': '/pt-br/sobre/' },
  contact: { 'en-US': '/contact/', 'pt-BR': '/pt-br/contato/' },
}

export const PAGE_JP: Record<PageId, string> = {
  home: '先進デジタルマーケティング',
  pricing: '料金',
  about: '運営者',
  contact: '連絡',
}

export const PAGE_META: Record<Locale, Record<PageId, { title: string; description: string }>> = {
  'en-US': {
    home: {
      title: 'SEO, GEO and Ads Agency | Advanced Digital Marketing LTDA',
      description: 'A São Paulo digital marketing agency for US businesses: SEO, GEO, paid search and websites.',
    },
    pricing: {
      title: 'Pricing: SEO, GEO and Ads | Advanced Digital Marketing LTDA',
      description: 'Compare monthly prices for technical SEO, backlinks, GEO, conversion tracking, ads, social media and CRM management. Pick your services, see the total and pay with Stripe.',
    },
    about: {
      title: 'About Andrew Philip Weilbacher | Advanced Digital Marketing LTDA',
      description: 'Meet Andrew Weilbacher, founder and marketing engineer at Advanced Digital Marketing LTDA.',
    },
    contact: {
      title: 'Contact | Advanced Digital Marketing LTDA',
      description: 'Contact Advanced Digital Marketing LTDA to discuss SEO, GEO, paid media, or web development.',
    },
  },
  'pt-BR': {
    home: {
      title: 'Advanced Digital Marketing LTDA | SEO local e visibilidade em respostas de IA',
      description: 'Agência de marketing digital para empresas brasileiras que precisam ser encontradas no Google, no Maps e nas respostas de IA.',
    },
    pricing: {
      title: 'Preços de SEO, GEO e Ads | Advanced Digital Marketing LTDA',
      description: 'Veja os preços mensais de SEO técnico, backlinks, GEO, rastreamento de conversões e gestão de anúncios, redes sociais e CRM. Monte seu pacote, veja o total e pague no Stripe.',
    },
    about: {
      title: 'Sobre Andrew Philip Weilbacher | Marketing digital em São Paulo',
      description: 'Conheça Andrew Weilbacher, fundador e operador da Advanced Digital Marketing LTDA. Atua com SEO técnico, GEO, desenvolvimento web e mídia paga.',
    },
    contact: {
      title: 'Contato | SEO local e visibilidade em IA',
      description: 'Fale sobre como sua empresa pode aparecer no Google, no Maps e nas respostas de IA.',
    },
  },
}

export const CHROME_COPY: Record<Locale, {
  navigation: Record<PageId, string>
  services: string
  servicesAll: string
  navigationLabel: string
  skipToContent: string
  bookCall: string
  menu: string
  close: string
  footerSummary: string
  footerNavigate: string
  footerContact: string
  footerBase: string
  footerTagline: string
  languageLabel: string
}> = {
  'en-US': {
    navigation: { home: 'Home', pricing: 'Pricing', about: 'About', contact: 'Contact' },
    services: 'Services',
    servicesAll: 'All services',
    navigationLabel: 'Primary navigation',
    skipToContent: 'Skip to content',
    bookCall: resolveCopy<string>(INQUIRY_CTA, 'en-US'),
    menu: 'Menu',
    close: 'Close',
    footerSummary: 'Search, paid media, and web development for businesses that need to be found by people and answer engines alike.',
    footerNavigate: 'Navigate',
    footerContact: 'Contact',
    footerBase: 'CNPJ 68.425.709/0001-72 · São Paulo, Brazil',
    footerTagline: 'Digital marketing agency',
    languageLabel: 'Language',
  },
  'pt-BR': {
    navigation: { home: 'Início', pricing: 'Preços', about: 'Sobre', contact: 'Contato' },
    services: 'Serviços',
    servicesAll: 'Todos os serviços',
    navigationLabel: 'Navegação principal',
    skipToContent: 'Pular para o conteúdo',
    bookCall: resolveCopy<string>(INQUIRY_CTA, 'pt-BR'),
    menu: 'Menu',
    close: 'Fechar',
    footerSummary: 'SEO, mídia paga e desenvolvimento web para empresas que precisam ser encontradas por pessoas e respostas de IA.',
    footerNavigate: 'Navegue',
    footerContact: 'Contato',
    footerBase: 'CNPJ 68.425.709/0001-72 · São Paulo, Brasil',
    footerTagline: 'Agência de marketing digital',
    languageLabel: 'Idioma',
  },
}

/**
 * Localized gateway routes listing all services. Not part of PAGE_IDS (they
 * render no nav entry of their own), but they must route through locale
 * helpers so the language switcher, edge geo handling and nav work on them.
 */
export const SERVICES_INDEX_ROUTES: Record<Locale, string> = {
  'en-US': '/services/',
  'pt-BR': '/pt-br/servicos/',
}

/** Title/description metadata for the services index (one entry per locale). */
export const SERVICES_INDEX_META: Record<Locale, { title: string; description: string }> = {
  'en-US': {
    title: 'Services | Advanced Digital Marketing LTDA',
    description:
      'SEO, GEO, paid media, social media, CRM, web and AI automation by Advanced Digital Marketing — subscribe monthly to the mix that fits, or engage per project.',
  },
  'pt-BR': {
    title: 'Serviços | Advanced Digital Marketing LTDA',
    description:
      'SEO, GEO, mídia paga, redes sociais, CRM, web e automação com IA pela Advanced Digital Marketing — assine mensalmente a combinação que faz sentido para você, ou contrate por projeto.',
  },
}

/** Returns the locale of a services-gateway pathname, if any. */
export function servicesIndexForPath(pathname: string): Locale | undefined {
  const normalized = normalizePath(pathname)
  if (normalized === '/services') return 'en-US'
  if (normalized === '/pt-br/servicos') return 'pt-BR'
  return undefined
}

/** True for any checkout route (currently only the pt-BR return page). */
export function isCheckoutPath(pathname: string): boolean {
  const normalized = normalizePath(pathname)
  return normalized.startsWith('/pt-br/checkout')
}

export function pageForPath(pathname: string): PageId | undefined {
  const normalized = normalizePath(pathname)

  return PAGE_IDS.find((page) =>
    LOCALES.some((locale) => normalizePath(LOCALE_ROUTES[page][locale]) === normalized),
  )
}

export function localeForPath(pathname: string): Locale {
  const normalized = normalizePath(pathname)
  return normalized === '/pt-br' || normalized.startsWith('/pt-br/') ? 'pt-BR' : 'en-US'
}

import { SERVICE_ROUTES, serviceForPath } from './services.ts'
import { LEGAL_ROUTES, legalPageForPath } from './legal-routes.ts'
import { normalizePath } from './path.ts'
import { publishingDay } from './publishing-day.ts'

export { normalizePath }

export const BLOG_INDEX_COPY = {
    description: L('Practical guides on search, AI visibility, paid media, and web development from Advanced Digital Marketing LTDA.', 'Experiências e guias sobre busca, visibilidade em IA, mídia paga e desenvolvimento web.'),
    title: L('Ideas for the answer engines.', 'Ideias para os mecanismos de resposta.'),
    intro: L('Working notes on search, AI visibility, paid media, and the systems that turn attention into demand.', 'Notas sobre busca, visibilidade em IA, mídia paga e sistemas digitais.'),
    review: L('Review', 'Avaliação'), read: L('Read the review', 'Leia a avaliação'), guide: L('Read the guide', 'Leia o guia'), guideLabel: L('Guide', 'Guia'),
  }

export const BLOG_ARTICLE_COPY = {
  readingEstimate: L('Estimated reading time', 'Tempo estimado de leitura'),
  review: L('Review', 'Avaliação'), guide: L('Guide', 'Guia'), reading: L('min read', 'min de leitura'),
  contents: L('Table of contents', 'Sumário'), onPage: L('On this page', 'Nesta página'),
  author: L('About the author', 'Sobre o autor'),
  bio: L('Andrew Philip Weilbacher is the founder of Advanced Digital Marketing LTDA. He works in digital marketing, analytics, software, and automation.', 'Andrew Philip Weilbacher é fundador da Advanced Digital Marketing LTDA. Trabalha com marketing digital, análise de dados, software e automação.'),
  about: L('More about Andrew', 'Mais sobre Andrew'),
}

/** Portuguese slug of every translated article, keyed by its English slug. */
const PORTUGUESE_BLOG_SLUG_FOR: Readonly<Record<string, string>> = {
  'agentic-video-benchmark': 'agentic-video-benchmark',
  'slop-benchmark-ai-agents': 'slop-benchmark-ai-agents',
  'openclaw-review-coolify-codex': 'openclaw-review-coolify-codex',
  'paperclip-review-coolify-codex': 'paperclip-review-coolify-codex',
  'chatgpt-ads-complete-guide-august-2026': 'chatgpt-ads-complete-guide-august-2026',
  'bilingual-website-seo': 'seo-site-bilingue',
  'traffic-without-qualified-leads': 'visitas-sem-leads-qualificados',
  'search-console-priorities': 'prioridades-search-console',
  'measure-seo-leads-revenue': 'medir-seo-leads-receita',
  'original-evidence-search-visibility': 'evidencias-originais-visibilidade',
  'core-web-vitals-priorities': 'prioridades-core-web-vitals',
  'when-to-merge-seo-pages': 'quando-consolidar-paginas-seo',
  'seo-content-refresh-decisions': 'atualizar-conteudo-seo',
  'evaluate-seo-partner': 'avaliar-parceiro-seo',
  'local-seo-lead-measurement': 'medir-leads-seo-local',
  'website-migration-seo': 'migracao-site-seo',
}

/**
 * First day (YYYY-MM-DD, publishing time zone) on which a translated pair links
 * its two articles, for pairs whose articles publish on different days. It is
 * the later of the two publishing days, so neither version points to an
 * article that still answers 404. Pairs published together are not listed.
 */
export const BLOG_PAIR_LIVE_FROM: Readonly<Record<string, string>> = {
  'search-console-priorities': '2026-12-20',
  'measure-seo-leads-revenue': '2026-12-22',
  'original-evidence-search-visibility': '2026-12-24',
  'core-web-vitals-priorities': '2026-12-26',
  'when-to-merge-seo-pages': '2026-12-28',
  'seo-content-refresh-decisions': '2026-12-30',
  'evaluate-seo-partner': '2027-01-01',
  'local-seo-lead-measurement': '2027-01-03',
  'website-migration-seo': '2027-01-05',
}

export const TRANSLATED_BLOG_SLUGS: readonly string[] = Object.keys(PORTUGUESE_BLOG_SLUG_FOR)

/** Portuguese slug of a translated article. Throws for a slug that has no translation. */
export function portugueseBlogSlug(englishSlug: string): string {
  const slug = PORTUGUESE_BLOG_SLUG_FOR[englishSlug]
  if (!slug) throw new Error(`No Portuguese slug for blog article "${englishSlug}"`)
  return slug
}

/** English slug of the translated article published at this Portuguese slug, if any. */
export function englishBlogSlug(portugueseSlug: string): string | undefined {
  return TRANSLATED_BLOG_SLUGS.find((slug) => portugueseBlogSlug(slug) === portugueseSlug)
}

/** Portuguese articles without an English original: each one moves to TRANSLATED_BLOG_SLUGS once it gets one. */
export const PORTUGUESE_ONLY_BLOG_SLUGS: readonly string[] = [
  'informacoes-verificaveis-marca',
]

/** English articles without a Portuguese version: each one moves to TRANSLATED_BLOG_SLUGS once it gets one. */
export const ENGLISH_ONLY_BLOG_SLUGS: readonly string[] = []

/** A blog URL split into its path and its slug; the slug is empty for the blog index. */
type BlogRoute = { path: string; slug: string }

/** True once both articles of the route's translated pair are live; pairs published together always are. */
function isBlogPairLive(route: BlogRoute, now: Date): boolean {
  const english = route.path.startsWith('/pt-br/') ? englishBlogSlug(route.slug) : route.slug
  const liveFrom = english === undefined ? undefined : BLOG_PAIR_LIVE_FROM[english]
  return liveFrom === undefined || liveFrom <= publishingDay(now)
}

function localizedBlogPath(route: BlogRoute, locale: Locale, now: Date) {
  if (!route.slug) return locale === 'pt-BR' ? '/pt-br/blog/' : '/blog/'
  if (route.path.startsWith('/pt-br/')) return localizedPortugueseArticle(route, locale, now)
  if (locale === 'en-US') return route.path
  return TRANSLATED_BLOG_SLUGS.includes(route.slug) && isBlogPairLive(route, now) ? `/pt-br/blog/${portugueseBlogSlug(route.slug)}/` : undefined
}

function localizedPortugueseArticle(route: BlogRoute, locale: Locale, now: Date) {
  const english = englishBlogSlug(route.slug)
  if (locale === 'en-US') return english && isBlogPairLive(route, now) ? `/blog/${english}/` : undefined
  return english || PORTUGUESE_ONLY_BLOG_SLUGS.includes(route.slug) ? route.path : undefined
}

/** Counterpart of a path in another locale. Blog pairs follow the publishing schedule, so `now` decides whether a translation links yet. */
export function localizedPath(pathname: string, locale: Locale, now = new Date()) {
  const page = pageForPath(pathname)
  if (page) return LOCALE_ROUTES[page][locale]
  const servicesLocale = servicesIndexForPath(pathname)
  if (servicesLocale) return SERVICES_INDEX_ROUTES[locale]
  const legalPage = legalPageForPath(pathname)
  if (legalPage) return LEGAL_ROUTES[legalPage][locale]
  const blogPath = blogPathForPath(pathname)
  if (blogPath) {
    const slug = blogPath.replace(/^\/pt-br/, '').slice('/blog/'.length).replace(/\/$/, '')
    return localizedBlogPath({ path: blogPath, slug }, locale, now)
  }
  const service = serviceForPath(pathname)
  return service ? SERVICE_ROUTES[service][locale] : undefined
}

/** Only unknown routes use a homepage destination; missing translations do not. */
export function languageSwitcherPath(pathname: string, locale: Locale, now = new Date()): string | undefined {
  const destination = localizedPath(pathname, locale, now)
  const known = destination !== undefined || LOCALES.some((availableLocale) => localizedPath(pathname, availableLocale, now) !== undefined)
  return known ? destination : LOCALE_ROUTES.home[locale]
}

/** The query a language switch keeps: the service ticked by the Pricing address. */
export function languageSwitchQuery(url: URL): string {
  if (pageForPath(url.pathname) !== 'pricing') return ''
  const preselect = url.searchParams.get('preselect')
  return preselect === null ? '' : `?${new URLSearchParams({ preselect })}`
}

export function absoluteUrl(pathname: string) {
  return new URL(pathname, SITE_ORIGIN).toString()
}

/**
 * Blog routes are English-only. Recognize them separately so callers can
 * distinguish an unavailable translation from an unknown route.
 */
export function blogPathForPath(pathname: string): string | undefined {
  const normalized = normalizePath(pathname)
  return normalized === '/blog' || normalized.startsWith('/blog/') || normalized === '/pt-br/blog' || normalized.startsWith('/pt-br/blog/') ? `${normalized}/` : undefined
}

/** Preserve the English blog URL until reviewed Portuguese equivalents exist. */
const BLOG_NAV_ITEM = { to: '/blog/', label: L('Blog', 'Blog'), jp: '記事' } as const

export function navigationForLocale(locale: Locale) {
  return [
    ...PAGE_IDS.map((page) => ({
      to: LOCALE_ROUTES[page][locale],
      label: CHROME_COPY[locale].navigation[page],
      jp: PAGE_JP[page],
    })),
    { ...BLOG_NAV_ITEM, to: locale === 'pt-BR' ? '/pt-br/blog/' : '/blog/', label: resolveCopy<string>(BLOG_NAV_ITEM.label, locale) },
  ]
}

export function homeSectionsForLocale(locale: Locale) {
  return locale === 'pt-BR'
    ? [
        { to: '/pt-br/#services', label: 'Serviços', jp: 'サービス' },
        { to: '/pt-br/#process', label: 'Processo', jp: '工程' },
        { to: '/pt-br/#why', label: 'Por que nós', jp: '強み' },
        { to: '/pt-br/#people', label: 'Pessoas', jp: '人' },
        { to: '/pt-br/#contact', label: 'Contato', jp: '連絡' },
      ]
    : [
        { to: '/#services', label: 'Services', jp: 'サービス' },
        { to: '/#process', label: 'Process', jp: '工程' },
        { to: '/#why', label: 'Why us', jp: '強み' },
        { to: '/#people', label: 'People', jp: '人' },
        { to: '/#contact', label: 'Contact', jp: '連絡' },
      ]
}

export type PortugueseSuggestionCountry = 'BR' | 'PT'

/** The country, when its visitors are offered the Portuguese page. */
export function portugueseSuggestionCountry(country: string | undefined): PortugueseSuggestionCountry | null {
  return country === 'BR' || country === 'PT' ? country : null
}

/**
 * The suggestion to show now, from the root layout data and `document.cookie`;
 * null for visitors who chose English. The cookie is read here, not on the
 * server, because SvelteKit can preload the data before the language link is
 * clicked. Throws when the data is missing or unexpected so the box never
 * disappears without an error.
 */
export function portugueseSuggestion(data: Record<string, unknown>, cookies: string): PortugueseSuggestionCountry | null {
  const country = data.portugueseSuggestion
  if (country !== null && country !== 'BR' && country !== 'PT') throw new Error('Root layout data has no valid portugueseSuggestion')
  return /(?:^|; )language=en-US(?:;|$)/.test(cookies) ? null : country
}

type LocaleRequest = {
  method: string
  pathname: string
  search: string
  language?: string
}

export type LocaleDecision =
  | { type: 'redirect'; location: string }
  | { type: 'next' }

export function decideLocaleRequest({ method, pathname, search, language }: LocaleRequest): LocaleDecision {
  if (method !== 'GET' && method !== 'HEAD') return { type: 'next' }
  if (normalizePath(pathname) === '/' && language === 'pt-BR') {
    return { type: 'redirect', location: `${LOCALE_ROUTES.home['pt-BR']}${search}` }
  }
  return { type: 'next' }
}
