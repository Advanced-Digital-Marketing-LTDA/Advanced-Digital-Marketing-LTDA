import type { Locale } from './locale'
import type { ServiceId, ServicePageId } from './services'

export const CASE_STUDIES_NAV_ITEM = { to: '/case-studies/', label: 'Case studies', jp: '実務' } as const

/** Menu entries per locale: the case studies are published in English only. */
export const CASE_STUDIES_NAV: Record<Locale, readonly (typeof CASE_STUDIES_NAV_ITEM)[]> = {
  'en-US': [CASE_STUDIES_NAV_ITEM],
  'pt-BR': [],
}

type ResultTable = { columns: readonly string[]; rows: readonly (readonly string[])[] }

export type CaseStudyResult = {
  label: string
  jp: string
  heading: string
  copy: readonly string[]
  table: ResultTable
  /** The service behind this result; its page links back to the study. */
  service?: { id: ServiceId; label: string }
}

export type CaseStudy = {
  path: string
  client: string
  clientSite: { href: string; label: string }
  titleLines: readonly string[]
  metaDescription: string
  summary: string
  /** The day the facts were measured, as read out to screen readers. */
  factsDate: string
  facts: readonly (readonly [label: string, value: string])[]
  /** What we did, in outline only: methods stay off the page. */
  work: readonly (readonly [area: string, copy: string])[]
  results: readonly CaseStudyResult[]
}

/** The Lippincott Team. Figures come from the client's OpenSEO project, read on 2026-12-28. The October 7 comparison uses the two Cypress questions worded identically in both AI checks. */
const AI_ANSWERS: CaseStudyResult = {
  label: 'AEO',
  jp: '生成',
  heading: 'Named when buyers ask AI for a realtor.',
  copy: [
    'We ask ChatGPT, Google AI Overviews and Google AI Mode the same questions, such as “Who is the best realtor in Cypress TX?” None of the questions mentions the team.',
    'We asked ChatGPT two of these questions on both October 7 and December 28, 2026, including “Who are the best realtors for buying a home in Cypress, Texas?” It named The Lippincott Team in 0% of its answers on October 7 and 100% on December 28.',
    'Across all three AI tools on December 28, 63% of the answers named the team and 21% cited the website.',
  ],
  table: {
    columns: ['Answers naming the team', 'Oct 7', 'Dec 28'],
    rows: [['ChatGPT, two Cypress questions', '0%', '100%'], ['Google AI Mode, all questions', 'Not tracked', '63%'], ['Google AI Overviews, all questions', 'Not tracked', '50%']],
  },
  service: { id: 'geo', label: 'See our GEO service' },
}

const GOOGLE_MAPS: CaseStudyResult = {
  label: 'Google Maps',
  jp: '在地',
  heading: 'In the top 3 across most of the map.',
  copy: [
    'We check Google Maps from 25 points on a 20 km by 20 km grid centered on the team’s Cypress address.',
    'On December 28, 2026, the team appeared at all 25 points for each of these searches.',
  ],
  table: {
    columns: ['Search', 'Points in the top 3', 'Average rank'],
    rows: [['cypress texas real estate agent', '16 of 25', '4.5'], ['realtors cypress tx', '15 of 25', '3.9'], ['cypress tx real estate agents', '14 of 25', '5.7']],
  },
}

const GOOGLE_SEARCH: CaseStudyResult = {
  label: 'Google search',
  jp: '検索',
  heading: 'More realtor searches in the top 20.',
  copy: [
    'We track mobile Google results from Cypress. This comparison uses the same 58 keywords on both dates and leaves out searches for the team’s own name.',
    'On September 10, 2026, 14 of them ranked in the top 20 and 7 in the top 10. On December 28, 30 ranked in the top 20 and 10 in the top 10. These four moved up:',
  ],
  table: {
    columns: ['Search', 'Sep 10', 'Dec 28'],
    rows: [['cypress tx realtors', 'Outside top 20', '6'], ['cypress realtors', '15', '7'], ['top real estate agent in bridgeland', 'Outside top 20', '10'], ['realtors cypress texas', 'Outside top 20', '12']],
  },
  service: { id: 'technical-seo', label: 'See our technical SEO service' },
}

/** Medians of 5 Lighthouse 13.9.1 runs per device on the live homepage, 2027-01-01. */
const CORE_WEB_VITALS: CaseStudyResult = {
  label: 'Core Web Vitals',
  jp: '速度',
  heading: '99 on desktop, 96 on mobile.',
  copy: [
    'Lighthouse is Google’s page speed test, and it scores a page out of 100. On January 1, 2027, we ran it five times on a phone setting and five times on desktop for the team’s homepage.',
    'These are the median results.',
  ],
  table: {
    columns: ['Lighthouse test', 'Mobile', 'Desktop'],
    rows: [['Performance score', '96', '99'], ['Largest Contentful Paint (LCP)', '2.3 s', '0.9 s'], ['Cumulative Layout Shift (CLS)', '0', '0']],
  },
}

export const LIPPINCOTT_TEAM: CaseStudy = {
  path: '/case-studies/the-lippincott-team/',
  client: 'The Lippincott Team',
  clientSite: { href: 'https://thelippincottteam.com/', label: 'thelippincottteam.com' },
  titleLines: ['Real estate', 'SEO and AEO', 'case study:', 'The Lippincott Team'],
  metaDescription: 'How The Lippincott Team, realtors in Cypress, Texas, show up in AI answers, Google Maps and Google search results, with dated figures.',
  summary: 'The Lippincott Team is a residential real estate team at eXp Realty, serving buyers and sellers in Cypress and across Northwest Houston. These are their results in AI answers, Google Maps and Google search.',
  factsDate: 'December 28, 2026',
  facts: [
    ['AI answers that name the team', '63%'],
    ['AI answers that cite their site', '21%'],
    ['Map points in the top 3 for “cypress texas real estate agent”', '16 of 25'],
    ['Keywords in the top 20', '30 of 58'],
  ],
  work: [
    ['Technical SEO', 'We pointed old links to the right pages on the team’s website and worked on page speed for phones.'],
    ['Content', 'We updated their Bridgeland and Tomball guides with current, dated facts, and built a calculator that estimates what sellers take home from a sale.'],
    ['AI search', 'We checked that AI search engines can reach the website, and we track how often AI answers name the team and cite the site.'],
    ['Strategy', 'We used our own proprietary strategies and algorithms to increase the team’s rankings and its visibility and mentions in AI answers.'],
  ],
  results: [AI_ANSWERS, GOOGLE_MAPS, GOOGLE_SEARCH, CORE_WEB_VITALS],
}

/** The page title: the heading's lines as one sentence. */
export const caseStudyTitle = (study: CaseStudy): string => study.titleLines.join(' ')

export const CASE_STUDIES: readonly CaseStudy[] = [LIPPINCOTT_TEAM]

/** Pages with no Portuguese version. */
export const CASE_STUDY_PATHS: readonly string[] = [CASE_STUDIES_NAV_ITEM.to, ...CASE_STUDIES.map((study) => study.path)]

/** Studies with results from a service, for its page. Published in English only. */
export function caseStudiesForService(locale: Locale, service: ServicePageId): readonly CaseStudy[] {
  return locale === 'en-US' ? CASE_STUDIES.filter((study) => study.results.some((result) => result.service?.id === service)) : []
}
