/**
 * Website and app subscription plans (user-defined spec).
 *
 * The website or app itself is free with any plan; the plan is a monthly
 * subscription. Three choices drive the price:
 *  - product: `website` (base) or `app` (base + a flat surcharge per tier)
 *  - tier: `maintenance`, `pages` (adds new pages) or `design` (adds design changes)
 *  - term: `annual` (1-year minimum term, base price) or `monthly` (no
 *    commitment, base × 2). Both are billed monthly.
 *
 * Prices are set per locale and charged in that locale's currency: reais on
 * pt-BR, dollars on en-US. The server always derives the amount from this
 * table; a browser-supplied amount is never accepted.
 */
import { LOCALES, type Locale } from '$lib/locale'

export const PLAN_PRODUCTS = ['website', 'app'] as const
export type PlanProduct = (typeof PLAN_PRODUCTS)[number]

export const PLAN_TIERS = ['maintenance', 'pages', 'design'] as const
export type PlanTier = (typeof PLAN_TIERS)[number]

export const PLAN_TERMS = ['annual', 'monthly'] as const
export type PlanTerm = (typeof PLAN_TERMS)[number]

/** Lowercase ISO codes, as the Stripe API takes and returns them. */
export type CheckoutCurrency = 'usd' | 'brl'

/** The currency plans are charged in: reais on pt-BR, dollars on en-US. */
export function planCurrency(locale: Locale): CheckoutCurrency {
  return locale === 'pt-BR' ? 'brl' : 'usd'
}

/** Monthly website price per locale on the 1-year term (before the term multiplier). */
export const PLAN_BASE_PRICE: Record<Locale, Record<PlanTier, number>> = {
  'en-US': { maintenance: 50, pages: 100, design: 150 },
  'pt-BR': { maintenance: 290, pages: 580, design: 870 },
}

/** What an app costs on top of the same website tier, on the 1-year term. */
export const APP_SURCHARGE: Record<Locale, number> = { 'en-US': 100, 'pt-BR': 580 }

/** Month-to-month costs 2× the 1-year-term price. */
export const MONTH_TO_MONTH_MULTIPLIER = 2

/** What the 1-year term saves against month to month, in whole percent. */
export const ANNUAL_DISCOUNT_PERCENT = Math.round((1 - 1 / MONTH_TO_MONTH_MULTIPLIER) * 100)

/** AUTHORITATIVE monthly price in the locale's currency: displayed and charged. */
export function planPrice(locale: Locale, product: PlanProduct, tier: PlanTier, term: PlanTerm): number {
  const base = PLAN_BASE_PRICE[locale][tier] + (product === 'app' ? APP_SURCHARGE[locale] : 0)
  return term === 'monthly' ? base * MONTH_TO_MONTH_MULTIPLIER : base
}

/** Plan names per locale (single source for UI and checkout titles). */
export const PLAN_NAMES: Record<Locale, Record<PlanProduct, Record<PlanTier, string>>> = {
  'en-US': {
    website: { maintenance: 'Website', pages: 'Website + New Pages', design: 'Website + Design Changes' },
    app: { maintenance: 'App', pages: 'App + New Screens', design: 'App + Design Changes' },
  },
  'pt-BR': {
    website: { maintenance: 'Site', pages: 'Site + Novas Páginas', design: 'Site + Mudanças de Design' },
    app: { maintenance: 'App', pages: 'App + Novas Telas', design: 'App + Mudanças de Design' },
  },
}

export const PLAN_TERM_NAMES: Record<Locale, Record<PlanTerm, string>> = {
  'en-US': { annual: '1-year term', monthly: 'Month to month' },
  'pt-BR': { annual: 'Contrato de 1 ano', monthly: 'Mês a mês' },
}

/** Checkout item title, e.g. "Website + New Pages (1-year term)". */
export function planTitle(locale: Locale, product: PlanProduct, tier: PlanTier, term: PlanTerm): string {
  return `${PLAN_NAMES[locale][product][tier]} (${PLAN_TERM_NAMES[locale][term]})`
}

const TERM_NOTICE: Record<Locale, Record<PlanTerm, string>> = {
  'en-US': {
    annual: 'This plan has a minimum term of 1 year, billed monthly.',
    monthly: 'This plan is month to month, billed monthly.',
  },
  'pt-BR': {
    annual: 'Este plano tem prazo mínimo de 1 ano, com cobrança mensal.',
    monthly: 'Este plano é mês a mês, com cobrança mensal.',
  },
}

/** The term, spelled out next to the pay button on the site and in Stripe. */
export function planTermNotice(locale: Locale, term: PlanTerm): string {
  return TERM_NOTICE[locale][term]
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
