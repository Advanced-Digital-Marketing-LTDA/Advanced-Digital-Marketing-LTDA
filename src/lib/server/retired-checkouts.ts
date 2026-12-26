/**
 * Checkouts the site no longer opens: retired products (the one-time website
 * builds, the US$ 60 Hosting service and app maintenance with the new-features
 * add-on) and everything sold at the prices before December 2026. A customer can still pay a session opened before a
 * change (Stripe sessions stay open for 24 hours) or reload its result page, so
 * the completion pages must recognize the amounts it was opened with.
 */
import { PLAN_TERMS, planExternalReference, planForReference, type CheckoutCurrency, type PlanProduct, type PlanSelection, type PlanTerm, type PlanTier } from '$lib/plans'
import type { ExpectedTotal } from './pricing.ts'

const RETIRED_BUILDS_USD: ReadonlyMap<string, number> = new Map([
  ['website-build:website:new', 750],
  ['website-build:website:migration', 1500],
  ['website-build:ecommerce:new', 1500],
  ['website-build:ecommerce:migration', 3000],
])

/** Old packages were billed in dollars on both locales, in this order. */
const RETIRED_PACKAGE_USD: ReadonlyMap<string, ExpectedTotal> = new Map([
  ['seo-content', { amount: 400, isFloor: false }],
  ['backlinks', { amount: 600, isFloor: false }],
  ['conversion-tracking', { amount: 500, isFloor: false }],
  ['paid-search', { amount: 100, isFloor: true }],
  ['meta-ads', { amount: 100, isFloor: true }],
])
const RETIRED_PACKAGE_ORDER = [...RETIRED_PACKAGE_USD.keys()]

const RETIRED_HOSTING_ID = 'hosting'
const RETIRED_HOSTING_USD = 60

/** Total of an old package, with or without Hosting, or null when it never existed. */
function retiredPackageUSD(reference: string): ExpectedTotal | null {
  const ids = reference.split('+')
  const others = ids.filter((id) => id !== RETIRED_HOSTING_ID)
  const hostingCount = ids.length - others.length
  const inOrder = RETIRED_PACKAGE_ORDER.filter((id) => others.includes(id))
  if (hostingCount > 1 || inOrder.length !== others.length || inOrder.join('+') !== others.join('+')) return null

  const lines = [...RETIRED_PACKAGE_USD].filter(([id]) => others.includes(id)).map(([, line]) => line)
  return {
    amount: lines.reduce((sum, line) => sum + line.amount, hostingCount * RETIRED_HOSTING_USD),
    isFloor: lines.some((line) => line.isFloor),
  }
}

type AppProduct = Exclude<PlanProduct, 'website'>
type RetiredAppPlan = { product: AppProduct; tier: 'maintenance'; term: PlanTerm; features: true }

/** App maintenance with the new-features add-on, by the reference it was sold under. */
const RETIRED_APP_PLANS: ReadonlyMap<string, RetiredAppPlan> = new Map(
  (['app', 'nextjs-app'] as const).flatMap((product) =>
    PLAN_TERMS.map((term) => {
      const plan: RetiredAppPlan = { product, tier: 'maintenance', term, features: true }
      return [planExternalReference(plan), plan]
    }),
  ),
)

/** What app maintenance with the add-on cost when it left the sale, on the 1-year term. */
const RETIRED_APP_PLAN_PRICE: Record<CheckoutCurrency, Record<AppProduct, number>> = {
  usd: { app: 250, 'nextjs-app': 350 },
  brl: { app: 625, 'nextjs-app': 875 },
}

/** What app maintenance with the add-on must have charged, or null for any other reference. */
export function retiredAppPlanTotal(reference: string, currency: CheckoutCurrency): ExpectedTotal | null {
  const plan = RETIRED_APP_PLANS.get(reference)
  return plan ? onTerm(plan, RETIRED_APP_PLAN_PRICE[currency][plan.product]) : null
}

/** Website and app plan prices in reais before December 2026, on the 1-year term. */
const RETIRED_PLAN_TIER_BRL: Record<PlanTier, number> = { maintenance: 290, pages: 580, design: 870 }
const RETIRED_PLAN_SURCHARGE_BRL: Record<PlanProduct, number> = { website: 0, app: 580, 'nextjs-app': 1160 }
const RETIRED_PLAN_FEATURES_BRL = 580
const RETIRED_MONTH_TO_MONTH_MULTIPLIER = 2

function retiredPlanBRL(reference: string): ExpectedTotal | null {
  const plan = planForReference(reference) ?? RETIRED_APP_PLANS.get(reference)
  if (!plan) return null
  const annual =
    RETIRED_PLAN_TIER_BRL[plan.tier] +
    RETIRED_PLAN_SURCHARGE_BRL[plan.product] +
    (plan.features ? RETIRED_PLAN_FEATURES_BRL : 0)
  return onTerm(plan, annual)
}

function onTerm({ term }: PlanSelection, annual: number): ExpectedTotal {
  return { amount: term === 'monthly' ? annual * RETIRED_MONTH_TO_MONTH_MULTIPLIER : annual, isFloor: false }
}

/** What a retired checkout must have charged in a currency, or null when it never existed. */
export function retiredCheckoutTotal(reference: string, currency: string | null): ExpectedTotal | null {
  if (currency === 'brl') return retiredPlanBRL(reference)
  if (currency !== 'usd') return null
  const build = RETIRED_BUILDS_USD.get(reference)
  return build === undefined ? retiredPackageUSD(reference) : { amount: build, isFloor: false }
}
