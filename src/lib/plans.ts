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
 * The `pages` and `design` app tiers can also carry the new-features add-on,
 * priced on top. App maintenance is maintenance only.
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

export function isPlanTerm(value: unknown): value is PlanTerm {
  return (PLAN_TERMS as readonly unknown[]).includes(value)
}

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
  'pt-BR': { maintenance: 125, pages: 250, design: 375 },
}

/** What each product costs on top of the same website tier, on the 1-year term. */
export const PRODUCT_SURCHARGE: Record<Locale, Record<PlanProduct, number>> = {
  'en-US': { website: 0, app: 100, 'nextjs-app': 200 },
  'pt-BR': { website: 0, app: 250, 'nextjs-app': 500 },
}

/** The new-features add-on for apps, per locale on the 1-year term. */
export const APP_FEATURES_PRICE: Record<Locale, number> = { 'en-US': 100, 'pt-BR': 250 }

/** Month-to-month costs 2× the 1-year-term price. */
export const MONTH_TO_MONTH_MULTIPLIER = 2

/** What the 1-year term saves against month to month, in whole percent. */
export const ANNUAL_DISCOUNT_PERCENT = Math.round((1 - 1 / MONTH_TO_MONTH_MULTIPLIER) * 100)

/** AUTHORITATIVE monthly price in the locale's currency: displayed and charged. */
export function planPrice(locale: Locale, product: PlanProduct, tier: PlanTier, term: PlanTerm): number {
  return priceOnTerm(PLAN_BASE_PRICE[locale][tier] + PRODUCT_SURCHARGE[locale][product], term)
}

/** Monthly price of the new-features add-on in the locale's currency. */
export function featuresPrice(locale: Locale, term: PlanTerm): number {
  return priceOnTerm(APP_FEATURES_PRICE[locale], term)
}

function priceOnTerm(annualPrice: number, term: PlanTerm): number {
  return term === 'monthly' ? annualPrice * MONTH_TO_MONTH_MULTIPLIER : annualPrice
}

type PlanText = {
  names: Record<PlanProduct, Record<PlanTier, string>>
  terms: Record<PlanTerm, { name: string; notice: string; packageNotice: string }>
  features: string
}

/** What leaving a 1-year contract early costs, stated beside every pay button that sells one. */
const EARLY_CANCEL = L(
  'If you cancel early, we charge the remaining months in full, except under the 7-day refund for individual consumers in Brazil, explained in our Terms.',
  'Se você cancelar antes, cobramos os meses restantes por inteiro, exceto no reembolso de 7 dias para consumidores pessoa física no Brasil, explicado nos nossos Termos.',
)

/** Plan and term names (single source for UI and checkout titles), plus the
 *  term spelled out for display next to the pay button. */
const PLAN_TEXT: CopySource<PlanText> = {
  features: L('New Features', 'Novas Funcionalidades'),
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
        'This is a 1-year contract, billed monthly.',
        'Este é um contrato de 1 ano, com cobrança mensal.',
      ),
      packageNotice: L('Minimum term of 1 year, billed monthly:', 'Prazo mínimo de 1 ano, com cobrança mensal:'),
    },
    monthly: {
      name: L('Month to month', 'Mês a mês'),
      notice: L('This plan is month to month, billed monthly.', 'Este plano é mês a mês, com cobrança mensal.'),
      packageNotice: L('Month to month, billed monthly:', 'Mês a mês, com cobrança mensal:'),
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
  return withEarlyCancel(locale, term, planText(locale).terms[term].notice)
}

/** The term of a package, naming the services sold on it: the same text beside
 *  the pay button on the site and in Stripe. */
export function packageTermNotice(locale: Locale, term: PlanTerm, serviceNames: readonly string[]): string {
  return withEarlyCancel(locale, term, `${planText(locale).terms[term].packageNotice} ${serviceNames.join(', ')}.`)
}

/** `notice`, followed on the 1-year term by what leaving early costs. */
export function withEarlyCancel(locale: Locale, term: PlanTerm, notice: string): string {
  return term === 'annual' ? `${notice} ${resolveCopy<string>(EARLY_CANCEL, locale)}` : notice
}

/** `features` adds the new-features add-on, sold only where `carriesFeatures`. */
export type PlanSelection = { product: PlanProduct; tier: PlanTier; term: PlanTerm; features: boolean }

/** Deterministic checkout reference (Stripe `client_reference_id`), e.g.
 *  "plan:website:pages:annual" or "plan:app:pages:annual:features". */
export function planExternalReference({ product, tier, term, features }: PlanSelection): string {
  return `plan:${product}:${tier}:${term}${features ? ':features' : ''}`
}

/** What Stripe charges each month: the plan, then the add-on when selected. */
export function planLineItems(locale: Locale, { product, tier, term, features }: PlanSelection): { name: string; unitAmount: number }[] {
  const plan = { name: planTitle(locale, product, tier, term), unitAmount: planPrice(locale, product, tier, term) }
  if (!features) return [plan]
  const addOn = { name: `${planText(locale).features} (${planTermName(locale, term)})`, unitAmount: featuresPrice(locale, term) }
  return [plan, addOn]
}

/** AUTHORITATIVE monthly total of a selection: displayed and charged. */
export function planTotal(locale: Locale, selection: PlanSelection): number {
  return planLineItems(locale, selection).reduce((sum, item) => sum + item.unitAmount, 0)
}

/** Whether a plan can carry the new-features add-on: apps above the maintenance tier. */
function carriesFeatures(product: PlanProduct, tier: PlanTier): boolean {
  return product !== 'website' && tier !== 'maintenance'
}

/** What a plan card sells; `featuresOn` is the buyer's new-features switch. */
export function planSelection(product: PlanProduct, tier: PlanTier, term: PlanTerm, featuresOn: boolean): PlanSelection {
  return { product, tier, term, features: featuresOn && carriesFeatures(product, tier) }
}

const featureChoices = (product: PlanProduct, tier: PlanTier): boolean[] => (carriesFeatures(product, tier) ? [false, true] : [false])

/** Every selection on sale. */
export const PLAN_SELECTIONS: readonly PlanSelection[] = PLAN_PRODUCTS.flatMap((product) =>
  PLAN_TIERS.flatMap((tier) =>
    PLAN_TERMS.flatMap((term) => featureChoices(product, tier).map((features) => ({ product, tier, term, features }))),
  ),
)

const PLANS_BY_REFERENCE: ReadonlyMap<unknown, PlanSelection> = new Map(
  PLAN_SELECTIONS.map((selection) => [planExternalReference(selection), selection]),
)

/** The plan a reference names, or undefined when this server never sells it. */
export function planForReference(reference: unknown): PlanSelection | undefined {
  return PLANS_BY_REFERENCE.get(reference)
}

/** The locale whose pages charge in a currency, or undefined when none does. */
export function localeForCurrency(currency: string | null): Locale | undefined {
  return LOCALES.find((candidate) => planCurrency(candidate) === currency)
}

/**
 * The monthly price a plan reference carries in a currency, or null
 * when this server never creates that combination.
 */
export function planPriceForReference(reference: string, currency: string | null): number | null {
  const plan = planForReference(reference)
  const locale = localeForCurrency(currency)
  return plan && locale ? planTotal(locale, plan) : null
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

/** Formats a plan price in the locale's currency, whole (e.g. R$ 1.250 / $100). */
export function formatPlanPrice(locale: Locale, value: number): string {
  return locale === 'pt-BR' ? brlWholeFormatter.format(value) : usdWholeFormatter.format(value)
}
