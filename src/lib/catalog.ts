/**
 * Subscription service catalog — the single source of truth for what can be
 * subscribed to and what it costs.
 *
 * Isomorphic (safe to import on server and client): it contains no secrets.
 * The client uses it only to DISPLAY prices; the authoritative total is always
 * recomputed server-side by `src/lib/server/pricing.ts`. Never accept a
 * client-supplied total as authoritative.
 *
 * Catalog ids (`CATALOG_SERVICE_IDS` / `CatalogServiceId`) are distinct from
 * the page-level service slugs in `src/lib/services.ts` (`SERVICE_IDS` /
 * `ServiceId`) — the names deliberately do not collide.
 */
import type { Locale } from '$lib/locale'
import type { PlanTerm } from '$lib/plans'

export const CATALOG_SERVICE_IDS = [
  'seo-content',
  'backlinks',
  'geo',
  'conversion-tracking',
  'paid-search',
  'meta-ads',
  'social-media-management',
  'crm-management',
  'core-web-vitals',
  'ai-automation',
] as const
export type CatalogServiceId = (typeof CATALOG_SERVICE_IDS)[number]

/**
 * Paid-ads management rule: the monthly management fee for an ads service is
 * `max(monthlyAdSpend × rate, minimum)`, in the page's currency. The fee is
 * always recomputed on the server.
 */
export const ADS_SPEND_RULE = {
  rate: 0.05,
  minimum: { 'en-US': 100, 'pt-BR': 250 },
} as const satisfies { rate: number; minimum: Record<Locale, number> }

/** The currency each locale's prices are shown in. */
export const LOCALE_CURRENCY: Record<Locale, string> = { 'en-US': 'USD', 'pt-BR': 'BRL' }

/** Whole amounts without cents; cents only when the amount has them. */
const PRICE_FORMAT = { style: 'currency', trailingZeroDisplay: 'stripIfInteger' } as const
const priceFormatters: Record<Locale, Intl.NumberFormat> = {
  'en-US': new Intl.NumberFormat('en-US', { ...PRICE_FORMAT, currency: LOCALE_CURRENCY['en-US'] }),
  'pt-BR': new Intl.NumberFormat('pt-BR', { ...PRICE_FORMAT, currency: LOCALE_CURRENCY['pt-BR'] }),
}

/** Formats an amount that is already in the locale's currency. */
export function formatPrice(locale: Locale, amount: number): string {
  return priceFormatters[locale].format(amount)
}

const adsFee = (locale: Locale) => ({
  rate: `${ADS_SPEND_RULE.rate * 100}%`,
  minimum: formatPrice(locale, ADS_SPEND_RULE.minimum[locale]),
})

/** The ads fee as the copy states it, written from the rule above. */
export const ADS_FEE = { 'en-US': adsFee('en-US'), 'pt-BR': adsFee('pt-BR') } satisfies Record<Locale, unknown>

/** Reais per dollar in the price tables: option cards store reais and show dollars at this rate. */
export const BRL_USD_REFERENCE_RATE = 2.5

/**
 * Upper bound for a monthly ad-spend figure (BRL or USD input), shared by the
 * client parsers and the server validators so a bound change cannot drift
 * between the form and the checkout.
 */
export const MAX_MONTHLY_AD_SPEND = 1_000_000

export type ServicePricing =
  /** One price on the 1-year term, another month to month. */
  | { kind: 'term'; monthly: Record<Locale, Record<PlanTerm, number>> }
  /** One monthly price. */
  | { kind: 'fixed'; monthly: Record<Locale, number> }
  | { kind: 'ads-spend' }
  /** One price charged once: no term, so no 1-year discount. */
  | { kind: 'one-time'; price: Record<Locale, number> }
  | { kind: 'quote' }

/** Pricing of the services checkout can sell. */
export type SoldPricing = Exclude<ServicePricing, { kind: 'quote' }>

export type CatalogService = {
  id: CatalogServiceId
  name: Record<Locale, string>
  description: Record<Locale, string>
  /** Prices are set per locale and charged in that locale's currency. */
  pricing: ServicePricing
  active: boolean
}

/** Monthly price of the technical SEO, GEO, social media and CRM services sold on a term. */
export const SEO_TERM_PRICING = {
  kind: 'term',
  monthly: { 'en-US': { annual: 300, monthly: 600 }, 'pt-BR': { annual: 750, monthly: 1500 } },
} as const satisfies ServicePricing

/** Monthly price of Backlinks. */
export const BACKLINKS_PRICING = {
  kind: 'term',
  monthly: { 'en-US': { annual: 600, monthly: 1200 }, 'pt-BR': { annual: 1500, monthly: 3000 } },
} as const satisfies ServicePricing

/** Price of the Core Web Vitals optimization, charged once. */
export const CORE_WEB_VITALS_PRICING = {
  kind: 'one-time',
  price: { 'en-US': 200, 'pt-BR': 500 },
} as const satisfies ServicePricing

/** What the 1-year term saves against month to month on every service sold on a term, in whole percent. */
export function termDiscountPercent(locale: Locale): number {
  const { annual, monthly } = SEO_TERM_PRICING.monthly[locale]
  return Math.round((1 - annual / monthly) * 100)
}

/** An active service sold at the SEO term price. */
function seoTermService(id: CatalogServiceId, name: Record<Locale, string>, description: Record<Locale, string>): CatalogService {
  return { id, name, description, pricing: SEO_TERM_PRICING, active: true }
}

export const SERVICES: Record<CatalogServiceId, CatalogService> = {
  // Sold as Technical SEO. The id stays, since checkout references and Pricing links carry it.
  'seo-content': {
    id: 'seo-content',
    name: { 'en-US': 'Technical SEO', 'pt-BR': 'SEO Técnico' },
    description: {
      'en-US':
        'Technical fixes are included. Each month we check your site, rank the problems, and ship fixes in the code. You also get four articles a month, planned around your buyers’ questions, with writing, on-page editing, and internal links.',
      'pt-BR':
        'As correções técnicas estão incluídas. Todo mês verificamos seu site, priorizamos os problemas e publicamos correções no código. Você também recebe quatro artigos por mês, planejados para responder às dúvidas dos seus compradores, com redação, edição on-page e links internos.',
    },
    pricing: SEO_TERM_PRICING,
    active: true,
  },
  backlinks: {
    id: 'backlinks',
    name: { 'en-US': 'Backlinks', 'pt-BR': 'Backlinks' },
    description: {
      'en-US':
        'Authority earned from sites that matter, with the source and the rationale reported for every placement.',
      'pt-BR':
        'Autoridade conquistada em sites relevantes, com a fonte e a justificativa reportadas para cada inserção.',
    },
    pricing: BACKLINKS_PRICING,
    active: true,
  },
  geo: {
    id: 'geo',
    name: { 'en-US': 'GEO', 'pt-BR': 'GEO' },
    description: {
      'en-US':
        'Monthly content and entity releases, citation tracking, new question monitoring and a quarterly strategy review.',
      'pt-BR':
        'Publicações mensais de conteúdo e entidades, acompanhamento de citações, monitoramento de novas perguntas e revisão estratégica trimestral.',
    },
    pricing: SEO_TERM_PRICING,
    active: true,
  },
  'conversion-tracking': {
    id: 'conversion-tracking',
    name: { 'en-US': 'Conversion Tracking', 'pt-BR': 'Rastreamento de Conversões' },
    description: {
      'en-US':
        'Conversion tracking built, tested, and maintained: an audit and event dictionary in month one, then a monthly data check, fixes, and one report.',
      'pt-BR':
        'Rastreamento de conversões implementado, testado e mantido: auditoria e dicionário de eventos no primeiro mês, depois checagem mensal dos dados, correções e um relatório.',
    },
    pricing: { kind: 'term', monthly: { 'en-US': { annual: 100, monthly: 200 }, 'pt-BR': { annual: 250, monthly: 500 } } },
    active: true,
  },
  'paid-search': {
    id: 'paid-search',
    name: { 'en-US': 'Google Ads Management', 'pt-BR': 'Gestão de Google Ads' },
    description: {
      'en-US':
        `Google Ads managed against the same keyword map as your organic strategy. Fee: ${ADS_FEE['en-US'].rate} of monthly ad spend, ${ADS_FEE['en-US'].minimum} minimum.`,
      'pt-BR':
        `Google Ads gerenciado com o mesmo mapa de palavras-chave da sua estratégia orgânica. Mensalidade: ${ADS_FEE['pt-BR'].rate} do investimento mensal em anúncios, mínimo de ${ADS_FEE['pt-BR'].minimum}.`,
    },
    pricing: { kind: 'ads-spend' },
    active: true,
  },
  'meta-ads': {
    id: 'meta-ads',
    name: { 'en-US': 'Meta Ads Management', 'pt-BR': 'Gestão de Meta Ads' },
    description: {
      'en-US':
        `Facebook and Instagram campaigns managed against the same conversion data as your organic strategy. Fee: ${ADS_FEE['en-US'].rate} of monthly ad spend, ${ADS_FEE['en-US'].minimum} minimum.`,
      'pt-BR':
        `Campanhas no Facebook e Instagram gerenciadas contra os mesmos dados de conversão da sua estratégia orgânica. Mensalidade: ${ADS_FEE['pt-BR'].rate} do investimento mensal em anúncios, mínimo de ${ADS_FEE['pt-BR'].minimum}.`,
    },
    pricing: { kind: 'ads-spend' },
    active: true,
  },
  'social-media-management': seoTermService(
    'social-media-management',
    { 'en-US': 'Social Media Management', 'pt-BR': 'Gestão de Redes Sociais' },
    {
      'en-US': 'Unlimited post creation and management. Still images are included, and videos are priced separately.',
      'pt-BR': 'Criação e gestão ilimitadas de posts. Imagens estáticas estão incluídas, e vídeos são cobrados à parte.',
    },
  ),
  'crm-management': seoTermService(
    'crm-management',
    { 'en-US': 'CRM Management', 'pt-BR': 'Gestão de CRM' },
    {
      'en-US': 'Free Frappe CRM setup, then monthly management with unlimited changes and configuration. Hosting is included.',
      'pt-BR': 'Implantação grátis do Frappe CRM e gestão mensal com alterações e configurações ilimitadas. Hospedagem incluída.',
    },
  ),
  'core-web-vitals': {
    id: 'core-web-vitals',
    name: { 'en-US': 'Core Web Vitals Optimization', 'pt-BR': 'Otimização de Core Web Vitals' },
    description: {
      'en-US':
        'Near-perfect Core Web Vitals. Andrew tests your pages, fixes loading, response and layout shifts in the code, and tests them again. You pay once.',
      'pt-BR':
        'Core Web Vitals quase perfeitos. Andrew testa suas páginas, corrige carregamento, resposta e estabilidade visual no código e testa de novo. Você paga uma vez.',
    },
    pricing: CORE_WEB_VITALS_PRICING,
    active: true,
  },
  'ai-automation': {
    id: 'ai-automation',
    name: { 'en-US': 'AI Automation', 'pt-BR': 'Automação com IA' },
    description: {
      'en-US':
        'AI automation and workflow engineering, scoped and quoted per project.',
      'pt-BR':
        'Automação com IA e engenharia de fluxos de trabalho, escopadas e orçadas sob consulta.',
    },
    pricing: { kind: 'quote' },
    active: true,
  },
}

export function isServiceId(value: unknown): value is CatalogServiceId {
  return typeof value === 'string' && (CATALOG_SERVICE_IDS as readonly string[]).includes(value)
}

export function getService(id: string): CatalogService | undefined {
  // Inherited Object.prototype keys ('constructor', 'toString', …) are not
  // catalog services — guard before indexing SERVICES.
  return isServiceId(id) ? SERVICES[id] : undefined
}

/** A service can be included in checkout when it is active and not quote-only. */
export function isSubscribable(service: CatalogService): boolean {
  return service.active && service.pricing.kind !== 'quote'
}

/** Monthly management fee for an ads service in the locale's currency, rounded to cents. */
export function adSpendFee(locale: Locale, monthlyAdSpend: number): number {
  const fee = Math.max(monthlyAdSpend * ADS_SPEND_RULE.rate, ADS_SPEND_RULE.minimum[locale])
  return Math.round(fee * 100) / 100
}

/** What a service costs a month in the locale's currency: displayed and charged. */
export function monthlyPrice(
  pricing: Exclude<SoldPricing, { kind: 'one-time' }>,
  locale: Locale,
  term: PlanTerm,
  monthlyAdSpend: number,
): number {
  switch (pricing.kind) {
    case 'term':
      return pricing.monthly[locale][term]
    case 'fixed':
      return pricing.monthly[locale]
    case 'ads-spend':
      return adSpendFee(locale, monthlyAdSpend)
  }
}

/** What the first payment charges for a service: its one-time price, or its first month. */
export function firstPaymentPrice(pricing: SoldPricing, locale: Locale, term: PlanTerm, monthlyAdSpend: number): number {
  return pricing.kind === 'one-time' ? pricing.price[locale] : monthlyPrice(pricing, locale, term, monthlyAdSpend)
}

/**
 * Formats an option-card price (src/lib/services.ts). Option prices are stored
 * once as `priceBRL`, so the two locales can never drift apart; en-US pages
 * show the dollar amount at the reference rate.
 */
export function formatOptionPrice(locale: Locale, priceBRL: number): string {
  return formatPrice(locale, optionPrice(locale, priceBRL))
}

/** An option price in the locale's own currency. */
export function optionPrice(locale: Locale, priceBRL: number): number {
  return locale === 'pt-BR' ? priceBRL : priceBRL / BRL_USD_REFERENCE_RATE
}
