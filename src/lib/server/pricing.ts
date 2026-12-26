/**
 * Authoritative subscription pricing (spec §4).
 *
 * The browser sends only selections and configuration; this module
 * independently recalculates every price from the server-side catalog. A
 * client-supplied total is never accepted — the trust boundary is:
 * browser picks services, server prices them, Stripe bills them.
 */
import {
  CATALOG_SERVICE_IDS,
  MAX_MONTHLY_AD_SPEND,
  SERVICES,
  isServiceId,
  isSubscribable,
  monthlyPrice,
  type CatalogService,
  type CatalogServiceId,
} from '$lib/catalog'
import type { Locale } from '$lib/locale'
import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
import { PLAN_TERMS, isPlanTerm, planTermName, withEarlyCancel, type PlanTerm } from '$lib/plans'

export type PricingErrorCode =
  | 'invalid_service'
  | 'service_unavailable'
  | 'quote_only_service'
  | 'invalid_ad_spend'
  | 'no_services_selected'
  | 'invalid_plan'
  | 'invalid_term'

export class PricingError extends Error {
  code: PricingErrorCode

  constructor(code: PricingErrorCode, message: string) {
    super(message)
    this.name = 'PricingError'
    this.code = code
  }
}

/**
 * Validates a `monthlyAdSpend` configuration value. Accepts a finite number
 * between 0 and MAX_MONTHLY_AD_SPEND (a spend of 0 still pays the minimum
 * management fee).
 */
function isValidAdSpend(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= MAX_MONTHLY_AD_SPEND
}

/** Extracts and validates the per-service monthly ad spend from the config. */
function monthlyAdSpendOf(rawConfig: Record<string, unknown>, id: CatalogServiceId): number {
  const perService = rawConfig[id]
  const value =
    typeof perService === 'object' && perService !== null
      ? (perService as Record<string, unknown>).monthlyAdSpend
      : undefined
  if (!isValidAdSpend(value)) {
    throw new PricingError('invalid_ad_spend', `Invalid monthly ad spend for ${id}`)
  }
  return value
}

/** One line of a quote: the amount is monthly, in the locale's currency. */
export type QuoteItem = { id: CatalogServiceId; name: string; amount: number }

export type Quote = {
  items: QuoteItem[]
  total: number
  externalReference: string
  /** The contract term and its notice, when a service sold on a term is in the package. */
  contract?: { term: PlanTerm; notice: string }
}

const PACKAGE_PREFIX = 'package:'

/**
 * Checkout reference of a package (Stripe `client_reference_id`). Services sold
 * on a term carry it, e.g. "package:seo-content:annual+paid-search".
 */
function packageReference(ids: readonly CatalogServiceId[], term: PlanTerm): string {
  const parts = ids.map((id) => (SERVICES[id].pricing.kind === 'term' ? `${id}:${term}` : id))
  return `${PACKAGE_PREFIX}${parts.join('+')}`
}

type PackageText = { termNotices: Record<PlanTerm, string> }
const PACKAGE_TEXT: CopySource<PackageText> = {
  termNotices: {
    annual: L('Minimum term of 1 year, billed monthly:', 'Prazo mínimo de 1 ano, com cobrança mensal:'),
    monthly: L('Month to month, billed monthly:', 'Mês a mês, com cobrança mensal:'),
  },
}

/** Throws a `PricingError` for the first selected id that cannot be sold. */
function validatedSelection(serviceIds: unknown, catalog: Record<CatalogServiceId, CatalogService>): CatalogServiceId[] {
  if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
    throw new PricingError('no_services_selected', 'No services selected')
  }
  const selection = new Set<CatalogServiceId>()
  for (const id of serviceIds) {
    if (!isServiceId(id)) throw new PricingError('invalid_service', `Unknown service: ${String(id)}`)
    const service = catalog[id]
    if (!service.active) throw new PricingError('service_unavailable', `Service unavailable: ${id}`)
    if (!isSubscribable(service)) throw new PricingError('quote_only_service', `Service is quote-only: ${id}`)
    selection.add(id)
  }
  return CATALOG_SERVICE_IDS.filter((id) => selection.has(id))
}

type SoldPricing = Parameters<typeof monthlyPrice>[0]

/** A service's pricing, for services that can be sold in a package. */
function soldPricing({ id, pricing }: CatalogService): SoldPricing {
  if (pricing.kind === 'quote') throw new PricingError('quote_only_service', `Service is quote-only: ${id}`)
  return pricing
}

/** The quote line of one service. A service sold on a term carries it in its name. */
function quoteItem(service: CatalogService, term: PlanTerm, locale: Locale, rawConfig: Record<string, unknown>): QuoteItem {
  const pricing = soldPricing(service)
  const name = pricing.kind === 'term' ? `${service.name[locale]} (${planTermName(locale, term)})` : service.name[locale]
  const adSpend = pricing.kind === 'ads-spend' ? monthlyAdSpendOf(rawConfig, service.id) : 0
  return { id: service.id, name, amount: monthlyPrice(pricing, locale, term, adSpend) }
}

/** The contract term and its notice, or undefined when no service is sold on a term. */
function contractOf(services: CatalogService[], term: PlanTerm, locale: Locale): Quote['contract'] {
  const names = services.filter(({ pricing }) => pricing.kind === 'term').map((service) => service.name[locale])
  if (names.length === 0) return undefined
  const notice = resolveCopy<PackageText>(PACKAGE_TEXT, locale).termNotices[term]
  return { term, notice: withEarlyCancel(locale, term, `${notice} ${names.join(', ')}.`) }
}

/** Keeps a sum of amounts at cent precision. */
const toCents = (total: number): number => Math.round(total * 100) / 100

/**
 * Authoritative monthly quote of a package, in the locale's currency: items in
 * catalog order, deduplicated, with a deterministic checkout reference.
 *
 * Throws `PricingError` with a machine-readable code on any invalid input.
 */
export function packageQuote(
  serviceIds: unknown,
  config: unknown,
  term: unknown,
  locale: Locale,
  catalog: Record<CatalogServiceId, CatalogService> = SERVICES,
): Quote {
  const ids = validatedSelection(serviceIds, catalog)
  if (!isPlanTerm(term)) throw new PricingError('invalid_term', 'Invalid contract term')
  const rawConfig = typeof config === 'object' && config !== null ? (config as Record<string, unknown>) : {}

  const items = ids.map((id) => quoteItem(catalog[id], term, locale, rawConfig))

  return {
    items,
    total: toCents(items.reduce((sum, item) => sum + item.amount, 0)),
    externalReference: packageReference(ids, term),
    contract: contractOf(ids.map((id) => catalog[id]), term, locale),
  }
}

/**
 * What a checkout reference must have charged. `isFloor` marks packages with an
 * ads service: their fee follows the customer's spend, so the amount is only
 * the least the server can charge.
 */
export type ExpectedTotal = { amount: number; isFloor: boolean }

/** True when a charged amount is one the server could have created. */
export function matchesExpected(expected: ExpectedTotal, amountTotal: number): boolean {
  return expected.isFloor ? amountTotal >= expected.amount : amountTotal === expected.amount
}

/**
 * The monthly total a package reference carries in the locale's currency, or
 * null for any reference `packageQuote` never emits (unknown ids, quote-only
 * services, duplicates, ids out of catalog order, a missing or mixed term).
 *
 * Used by the checkout-completion pages to refuse success claims for paid
 * sessions that are not bound to a checkout this site created.
 */
export function packageTotalForReference(reference: string, locale: Locale): ExpectedTotal | null {
  if (!reference.startsWith(PACKAGE_PREFIX)) return null
  const named = new Set(reference.slice(PACKAGE_PREFIX.length).split('+').map((part) => part.split(':')[0]))
  const ids = CATALOG_SERVICE_IDS.filter((id) => named.has(id) && isSubscribable(SERVICES[id]))
  // Rebuilding the reference rejects every spelling the server never emits.
  const term = PLAN_TERMS.find((candidate) => packageReference(ids, candidate) === reference)
  if (!term || ids.length === 0) return null
  return {
    amount: toCents(ids.reduce((sum, id) => sum + monthlyPrice(soldPricing(SERVICES[id]), locale, term, 0), 0)),
    isFloor: ids.some((id) => SERVICES[id].pricing.kind === 'ads-spend'),
  }
}
