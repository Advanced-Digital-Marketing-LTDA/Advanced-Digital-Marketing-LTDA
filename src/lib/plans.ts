/**
 * Website and app subscription plans (user-defined spec).
 *
 * The website or app itself is free with any plan; the plan is a monthly
 * subscription. Three choices drive the price:
 *  - product: `website` (base), `app` (built in Svelte) or `nextjs-app` (built in
 *    Next.js); each app adds a flat surcharge to every tier
 *  - tier: `maintenance`, `pages` (adds new pages) or `design` (adds design changes)
 *  - term: `annual` (1-year minimum term, base price) or `monthly` (no
 *    commitment, base × 2). Both are billed monthly.
 *
 * Prices are set per locale and charged in that locale's currency: reais on
 * pt-BR, dollars on en-US. The server always derives the amount from this
 * table; a browser-supplied amount is never accepted.
 */
import { LOCALES, type Locale } from '$lib/locale'
import { C, L, resolveCopy, type CopySource } from '$lib/localized-copy'

export const PLAN_PRODUCTS = ['website', 'app', 'nextjs-app'] as const
export type PlanProduct = (typeof PLAN_PRODUCTS)[number]

export const PLAN_TIERS = ['maintenance', 'pages', 'design'] as const
export type PlanTier = (typeof PLAN_TIERS)[number]

export const PLAN_TERMS = ['annual', 'monthly'] as const
export type PlanTerm = (typeof PLAN_TERMS)[number]

/** Lowercase ISO codes, as the Stripe API takes and returns them. */
export type CheckoutCurrency = 'usd' | 'brl'

/** The currency plans are charged in: reais on pt-BR, dollars on en-US. */
export function planCurrency(locale: Locale): CheckoutCurrency {
  switch (locale) {
    case 'en-US':
      return 'usd'
    case 'pt-BR':
      return 'brl'
  }
}

/** Monthly website price per locale on the 1-year term (before the term multiplier). */
export const PLAN_BASE_PRICE: Record<Locale, Record<PlanTier, number>> = {
  'en-US': { maintenance: 50, pages: 100, design: 150 },
  'pt-BR': { maintenance: 290, pages: 580, design: 870 },
}

/** What each product costs on top of the same website tier, on the 1-year term. */
export const PRODUCT_SURCHARGE: Record<Locale, Record<PlanProduct, number>> = {
  'en-US': { website: 0, app: 100, 'nextjs-app': 200 },
  'pt-BR': { website: 0, app: 580, 'nextjs-app': 1160 },
}

/** Month-to-month costs 2× the 1-year-term price. */
export const MONTH_TO_MONTH_MULTIPLIER = 2

/** What the 1-year term saves against month to month, in whole percent. */
export const ANNUAL_DISCOUNT_PERCENT = Math.round((1 - 1 / MONTH_TO_MONTH_MULTIPLIER) * 100)

/** AUTHORITATIVE monthly price in the locale's currency: displayed and charged. */
export function planPrice(locale: Locale, product: PlanProduct, tier: PlanTier, term: PlanTerm): number {
  const base = PLAN_BASE_PRICE[locale][tier] + PRODUCT_SURCHARGE[locale][product]
  return term === 'monthly' ? base * MONTH_TO_MONTH_MULTIPLIER : base
}

type PlanText = {
  names: Record<PlanProduct, Record<PlanTier, string>>
  terms: Record<PlanTerm, { name: string; notice: string }>
}

/** Plan and term names (single source for UI and checkout titles), plus the
 *  term spelled out for display next to the pay button. */
const PLAN_TEXT: CopySource<PlanText> = {
  names: {
    website: {
      maintenance: L('Website', 'Site'),
      pages: L('Website + New Pages', 'Site + Novas Páginas'),
      design: L('Website + Design Changes', 'Site + Mudanças de Design'),
    },
    app: {
      maintenance: C('App'),
      pages: L('App + New Screens', 'App + Novas Telas'),
      design: L('App + Design Changes', 'App + Mudanças de Design'),
    },
    'nextjs-app': {
      maintenance: L('Next.js App', 'App em Next.js'),
      pages: L('Next.js App + New Screens', 'App em Next.js + Novas Telas'),
      design: L('Next.js App + Design Changes', 'App em Next.js + Mudanças de Design'),
    },
  },
  terms: {
    annual: {
      name: L('1-year term', 'Contrato de 1 ano'),
      notice: L(
        'This plan has a minimum term of 1 year, billed monthly.',
        'Este plano tem prazo mínimo de 1 ano, com cobrança mensal.',
      ),
    },
    monthly: {
      name: L('Month to month', 'Mês a mês'),
      notice: L('This plan is month to month, billed monthly.', 'Este plano é mês a mês, com cobrança mensal.'),
    },
  },
}

const planText = (locale: Locale): PlanText => resolveCopy<PlanText>(PLAN_TEXT, locale)

export function planName(locale: Locale, product: PlanProduct, tier: PlanTier): string {
  return planText(locale).names[product][tier]
}

export function planTermName(locale: Locale, term: PlanTerm): string {
  return planText(locale).terms[term].name
}

/** Checkout item title, e.g. "Website + New Pages (1-year term)". */
export function planTitle(locale: Locale, product: PlanProduct, tier: PlanTier, term: PlanTerm): string {
  return `${planName(locale, product, tier)} (${planTermName(locale, term)})`
}

/** The term, spelled out next to the pay button on the site and in Stripe. */
export function planTermNotice(locale: Locale, term: PlanTerm): string {
  return planText(locale).terms[term].notice
}

/** Deterministic checkout reference (Stripe `client_reference_id`), e.g. "plan:website:pages:annual". */
export function planExternalReference(product: PlanProduct, tier: PlanTier, term: PlanTerm): string {
  return `plan:${product}:${tier}:${term}`
}

export type PlanSelection = { product: PlanProduct; tier: PlanTier; term: PlanTerm }

/** Every plan on sale, keyed by its checkout reference. */
const PLANS_BY_REFERENCE: ReadonlyMap<unknown, PlanSelection> = new Map(
  PLAN_PRODUCTS.flatMap((product) =>
    PLAN_TIERS.flatMap((tier) =>
      PLAN_TERMS.map((term) => [planExternalReference(product, tier, term), { product, tier, term }] as const),
    ),
  ),
)

/** The plan a reference names, or undefined when this server never sells it. */
export function planForReference(reference: unknown): PlanSelection | undefined {
  return PLANS_BY_REFERENCE.get(reference)
}

/**
 * The monthly price a plan reference carries in a currency, or null
 * when this server never creates that combination.
 */
export function planPriceForReference(reference: string, currency: string | null): number | null {
  const plan = planForReference(reference)
  const locale = LOCALES.find((candidate) => planCurrency(candidate) === currency)
  return plan && locale ? planPrice(locale, plan.product, plan.tier, plan.term) : null
}

const brlWholeFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})
const usdWholeFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

/** Formats a plan price in the locale's currency, whole (e.g. R$ 1.160 / $100). */
export function formatPlanPrice(locale: Locale, value: number): string {
  return locale === 'pt-BR' ? brlWholeFormatter.format(value) : usdWholeFormatter.format(value)
}
