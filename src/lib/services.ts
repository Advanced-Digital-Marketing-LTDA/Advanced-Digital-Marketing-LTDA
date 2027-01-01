import type { Locale } from '$lib/locale'
import { normalizePath } from './path.ts'
import { BACKLINKS_PRICING, CORE_WEB_VITALS_PRICING, SEO_TERM_PRICING, formatOptionPrice, formatPrice, getService, isSubscribable, type CatalogServiceId } from './catalog'
import { C, L, resolveCopy, type CopySource } from './localized-copy'
import { INQUIRY_CTA } from './common-copy'

export const SERVICE_IDS = ['technical-seo', 'geo', 'web-development', 'paid-search', 'meta-ads', 'social-media-management', 'crm-management', 'ai-automation'] as const
export type ServiceId = (typeof SERVICE_IDS)[number]

/** Services with a page under another service's page. The menu lists them under it; the Services page does not list them. */
export const SUBSERVICE_PARENT = { 'core-web-vitals': 'technical-seo' } as const satisfies Record<string, ServiceId>
export type SubserviceId = keyof typeof SUBSERVICE_PARENT
export const SUBSERVICE_IDS = Object.keys(SUBSERVICE_PARENT) as SubserviceId[]

/** Every service with its own page, each subservice right after its parent. */
export type ServicePageId = ServiceId | SubserviceId
export const SERVICE_PAGE_IDS: readonly ServicePageId[] = SERVICE_IDS.flatMap((id) => [
  id,
  ...SUBSERVICE_IDS.filter((child) => SUBSERVICE_PARENT[child] === id),
])

export function isSubservice(service: ServicePageId): service is SubserviceId {
  return Object.hasOwn(SUBSERVICE_PARENT, service)
}

export type ServiceOption = {
  flag?: string
  jp: string
  name: string
  /** Price in BRL; en-US renders it in dollars at the catalog's reference
   *  rate (BRL_USD_REFERENCE_RATE). `null` means no fixed price and renders
   *  `priceLabel` instead (e.g. 'Quote only'). */
  priceBRL: number | null
  /** Month-to-month price, for services whose `priceBRL` is the 1-year term. */
  monthToMonthBRL?: number
  /** Locale label rendered when priceBRL is null (e.g. 'Quote only'). */
  priceLabel?: string
  per: string
  desc: string
  items: string[]
  cta: string
  subject: string
  /** What the contact form says the request is about, in the page's language. */
  topic: string
  /** Same-page pricing/checkout section this CTA scrolls to (e.g. '#builds').
   *  Unset falls back to the service default and then to the contact form.
   *  Explicit `null` forces the contact form — for one-time options that
   *  have no pricing section and must never land on the recurring checkout. */
  pricingAnchor?: string | null
  /** Catalog subscription this option's CTA opens the Pricing page with,
   *  ticked alone in the package builder. */
  preselect?: CatalogServiceId
}

export type ServiceStep = { jp: string; title: string; text: string }

export type ServiceContent = {
  navLabel: string
  navJp: string
  kicker: string
  promise: string
  hero: [string, string]
  sub: string
  optionsLabel: string
  optionsHeading: string
  optionsLead: string
  options: ServiceOption[]
  optionsNote: string
  optionsNoteStrong: string
  processLabel: string
  processHeading: string
  steps: ServiceStep[]
  auditCta: string
  contactLabel: string
  contactHeading: string
  contactSub: string
  bookCall: string
  seeOptions: string
  /** Default pricing section anchor for this service's option CTAs (e.g.
   *  '#builds'). Services without a pricing section keep mailto CTAs. */
  pricingAnchor?: string
}

/** A subservice page takes the rest of its copy from its Markdown file. */
export type SubserviceContent = Pick<
  ServiceContent,
  'navLabel' | 'navJp' | 'optionsLabel' | 'optionsHeading' | 'optionsLead' | 'options' | 'optionsNote' | 'optionsNoteStrong' | 'pricingAnchor'
>

/**
 * Contact-route href that carries the option's subject so the owner
 * notification can name the requested service (validated server-side).
 */
export function contactHref(contactRoute: string, subject: string | undefined): string {
  return subject ? `${contactRoute}?subject=${encodeURIComponent(subject)}` : contactRoute
}

/** Pricing-route href that ticks one service in the package builder, or none. */
export function pricingHref(pricingRoute: string, preselect: CatalogServiceId | undefined): string {
  return preselect ? `${pricingRoute}?preselect=${encodeURIComponent(preselect)}` : pricingRoute
}

/**
 * Single source of truth for an option CTA's destination — used by
 * `ServiceOptions.svelte` and pinned by `services.unit.test.ts` so the resolved
 * behavior (not the raw data field) is what the tests guard:
 *  - a catalog subscription → the Pricing page with only that service ticked;
 *  - explicit `pricingAnchor: null` → the contact form (with `?subject=` when
 *    the option carries one);
 *  - an explicit anchor → that anchor;
 *  - otherwise the service-level default anchor, or the contact form when the
 *    service has none.
 */
export function resolveOptionCtaHref(
  option: Pick<ServiceOption, 'pricingAnchor' | 'preselect'> & { subject?: string },
  service: Pick<ServiceContent, 'pricingAnchor'>,
  routes: { contact: string; pricing: string },
): string {
  if (option.preselect) return pricingHref(routes.pricing, option.preselect)
  // Explicit `null` must NOT inherit the service default (one-time options
  // force the contact form), so the ternary cannot be replaced with `??` —
  // nullish coalescing would collapse explicit null into the service default.
  const anchor = option.pricingAnchor === null ? null : option.pricingAnchor ?? service.pricingAnchor ?? null
  return anchor ?? contactHref(routes.contact, option.subject)
}

export const SERVICE_ROUTES: Record<ServicePageId, Record<Locale, string>> = {
  'technical-seo': { 'en-US': '/services/technical-seo/', 'pt-BR': '/pt-br/servicos/technical-seo/' },
  'core-web-vitals': { 'en-US': '/services/technical-seo/core-web-vitals/', 'pt-BR': '/pt-br/servicos/technical-seo/core-web-vitals/' },
  geo: { 'en-US': '/services/geo/', 'pt-BR': '/pt-br/servicos/geo/' },
  'web-development': { 'en-US': '/services/web-development/', 'pt-BR': '/pt-br/servicos/web-development/' },
  'paid-search': { 'en-US': '/services/paid-search/', 'pt-BR': '/pt-br/servicos/paid-search/' },
  'meta-ads': { 'en-US': '/services/meta-ads/', 'pt-BR': '/pt-br/servicos/meta-ads/' },
  'social-media-management': { 'en-US': '/services/social-media-management/', 'pt-BR': '/pt-br/servicos/gestao-de-redes-sociais/' },
  'crm-management': { 'en-US': '/services/crm-management/', 'pt-BR': '/pt-br/servicos/gestao-de-crm/' },
  'ai-automation': { 'en-US': '/services/ai-automation/', 'pt-BR': '/pt-br/servicos/ai-automation/' },
}

/**
 * Maps each site service page to the subscription-catalog services its card on
 * the Services page lists. Empty arrays mean the card lists none (the own
 * price of GEO, social media and CRM management opens the card, websites and apps list their plans — see plans.ts — and
 * AI automation is quote-only).
 */
export const SERVICE_SUBSCRIPTIONS: Record<ServiceId, CatalogServiceId[]> = {
  'technical-seo': ['seo-content', 'backlinks'],
  geo: [],
  'web-development': [],
  'paid-search': ['paid-search'],
  'meta-ads': ['meta-ads'],
  'social-media-management': [],
  'crm-management': [],
  'ai-automation': [],
}

/** Service pages that link to the package builder, and the service each one ticks there. */
export const PACKAGE_PRESELECT = {
  'technical-seo': 'seo-content',
  geo: 'geo',
  'paid-search': 'paid-search',
  'meta-ads': 'meta-ads',
  'social-media-management': 'social-media-management',
  'crm-management': 'crm-management',
} as const satisfies Partial<Record<ServiceId, CatalogServiceId>>
export type PackagePageId = keyof typeof PACKAGE_PRESELECT

export function isPackagePage(service: ServicePageId): service is PackagePageId {
  return Object.hasOwn(PACKAGE_PRESELECT, service)
}

/** The services a Pricing page address (`?preselect=`) ticks in the package builder. */
export function preselectedServices(raw: string | null): CatalogServiceId[] {
  if (raw === null) return []
  const service = getService(raw)
  if (service && isSubscribable(service)) return [service.id]
  console.warn(`[pricing] ignored unknown preselect ${JSON.stringify(raw.slice(0, 60))}`)
  return []
}

// ─── Copy tables ────────────────────────────────────────────────────────────
//
// Copy is declared ONCE per leaf with L(en, pt) / C(shared) from
// localized-copy.ts and resolved into the plain per-locale records below —
// the two parallel locale literals this replaces are what the SonarCloud
// duplication gate flagged (7.9% > 3%). Each option/step group is its own
// named constant so no two service declarations repeat the same structure
// inline. SERVICE_META / SERVICE_CONTENT keep their exact public shapes.

type ServiceMeta = { title: string; description: string }

/** The one-time Core Web Vitals optimization, in reais. */
const CORE_WEB_VITALS_PRICE = CORE_WEB_VITALS_PRICING.price['pt-BR']

const SERVICE_META_SOURCE: CopySource<Record<ServicePageId, ServiceMeta>> = {
  'technical-seo': {
    title: L('Technical SEO Services | Implementation and QA | ADM', 'SEO técnico e local | Diagnóstico e implementação | ADM'),
    description: L(
      'A technical SEO audit of crawling, indexing, Core Web Vitals and structured data. Get a ranked fix list and a 90-day roadmap in two weeks.',
      'Auditoria de SEO técnico: rastreamento, indexação, Core Web Vitals e dados estruturados. Receba uma lista priorizada e um roteiro de 90 dias em duas semanas.',
    ),
  },
  'core-web-vitals': {
    title: L(
      `Core Web Vitals Optimization Services | ${formatOptionPrice('en-US', CORE_WEB_VITALS_PRICE)} | ADM`,
      `Otimização de Core Web Vitals | ${formatOptionPrice('pt-BR', CORE_WEB_VITALS_PRICE)} | ADM`,
    ),
    description: L(
      `Hire Core Web Vitals consultant Andrew Weilbacher: near-perfect loading, response and visual stability, fixed in your code. ${formatOptionPrice('en-US', CORE_WEB_VITALS_PRICE)}, one time.`,
      `Consultor de Core Web Vitals, Andrew Weilbacher deixa carregamento, resposta e estabilidade visual quase perfeitos, direto no código. ${formatOptionPrice('pt-BR', CORE_WEB_VITALS_PRICE)}, pagamento único.`,
    ),
  },
  geo: {
    title: L('Advanced Digital Marketing LTDA | GEO', 'Advanced Digital Marketing LTDA | GEO e visibilidade em IA'),
    description: L(
      'GEO by Advanced Digital Marketing: entity mapping, answer-first content and citation tracking for ChatGPT, Perplexity and Google AI Overviews.',
      'GEO pela Advanced Digital Marketing: mapeamento de entidades, conteúdo answer-first e rastreamento de citações para ChatGPT, Perplexity e AI Overviews do Google.',
    ),
  },
  'web-development': {
    title: L('Advanced Digital Marketing LTDA | Web Development', 'Advanced Digital Marketing LTDA | Sites e landing pages'),
    description: L(
      'Web development by Advanced Digital Marketing: Svelte and Astro builds where performance budgets, semantic HTML and structured data are built in from the first commit.',
      'Desenvolvimento web pela Advanced Digital Marketing: builds em Svelte e Astro com orçamentos de performance, HTML semântico e dados estruturados embutidos desde o primeiro commit.',
    ),
  },
  'paid-search': {
    title: L('Advanced Digital Marketing LTDA | Paid Search', 'Advanced Digital Marketing LTDA | Google Ads'),
    description: L(
      'Paid search by Advanced Digital Marketing: Google Ads managed against the same keyword map as your organic strategy. One plan, two channels, one set of numbers.',
      'Google Ads pela Advanced Digital Marketing: gerenciado com o mesmo mapa de palavras-chave da sua estratégia orgânica. Um plano, dois canais, os mesmos números.',
    ),
  },
  'meta-ads': {
    title: C('Advanced Digital Marketing LTDA | Meta Ads'),
    description: L(
      'Meta Ads by Advanced Digital Marketing: Facebook and Instagram campaigns managed against the same keyword and conversion data as your organic strategy. One plan, every channel.',
      'Meta Ads pela Advanced Digital Marketing: campanhas no Facebook e Instagram gerenciadas contra os mesmos dados de palavras-chave e conversão da sua estratégia orgânica. Um plano, todos os canais.',
    ),
  },
  'social-media-management': {
    title: L('Social Media Management: Unlimited Posts | ADM', 'Gestão de Redes Sociais: Posts Ilimitados | ADM'),
    description: L(
      `Social media management with unlimited posts for ${formatPrice('en-US', SEO_TERM_PRICING.monthly['en-US'].annual)} a month on a 1-year contract. Still images are included. Videos are priced separately.`,
      `Gestão de redes sociais com posts ilimitados por ${formatPrice('pt-BR', SEO_TERM_PRICING.monthly['pt-BR'].annual)} por mês no contrato de 1 ano. Imagens estáticas incluídas. Vídeos cobrados à parte.`,
    ),
  },
  'crm-management': {
    title: L('CRM Management: Free Frappe CRM Setup | ADM', 'Gestão de CRM: Frappe CRM com Implantação Grátis | ADM'),
    description: L(
      `CRM management for ${formatPrice('en-US', SEO_TERM_PRICING.monthly['en-US'].annual)} a month on a 1-year contract. We set up Frappe CRM for free. Unlimited changes and configuration. Hosting included.`,
      `Gestão de CRM por ${formatPrice('pt-BR', SEO_TERM_PRICING.monthly['pt-BR'].annual)} por mês no contrato de 1 ano. Implantamos o Frappe CRM de graça. Alterações e configurações ilimitadas. Hospedagem incluída.`,
    ),
  },
  'ai-automation': {
    title: L('Advanced Digital Marketing LTDA | AI Automation', 'Advanced Digital Marketing LTDA | Automação com IA'),
    description: L(
      'AI automation by Advanced Digital Marketing: agents, integrations and internal tools that remove repetitive work from your operations — scoped and quoted per project.',
      'Automação com IA pela Advanced Digital Marketing: agentes, integrações e ferramentas internas que removem trabalho repetitivo das suas operações — escopados e orçados sob consulta.',
    ),
  },
}

export const SERVICE_META: Record<Locale, Record<ServicePageId, ServiceMeta>> = {
  'en-US': resolveCopy<Record<ServicePageId, ServiceMeta>>(SERVICE_META_SOURCE, 'en-US'),
  'pt-BR': resolveCopy<Record<ServicePageId, ServiceMeta>>(SERVICE_META_SOURCE, 'pt-BR'),
}

/** Copy shared verbatim across the audit/retainer service pages. */
const SHARED = {
  optionsLabel: L('Options', 'Opções'),
  optionsNote: L(
    'you work directly with the founder, with weekly written updates and a straight answer if we are not the right fit.',
    'você trabalha direto com o fundador, com atualizações semanais por escrito e uma resposta direta se não formos a escolha certa.',
  ),
  optionsNoteStrong: L('Every option:', 'Toda opção:'),
  processLabel: L('Process', 'Processo'),
  processHeading: L('How it runs', 'Como o trabalho acontece'),
  contactLabel: L('Contact', 'Contato'),
  contactSub: L(
    'One short form starts it. We reply within one business day with next steps and a straight answer on whether we can help.',
    'Um formulário curto começa tudo. Respondemos em até um dia útil com os próximos passos e uma resposta direta sobre se podemos ajudar.',
  ),
  bookCall: INQUIRY_CTA,
  seeOptions: L('See the options', 'Ver as opções'),
  flagRecommended: L('Recommended', 'Recomendado'),
  perTwoWeeks: L('One time · 2 weeks', 'Pagamento único · 2 semanas'),
  perFourWeeks: L('One time · 4 weeks', 'Pagamento único · 4 semanas'),
  perMonth: L('Per month', 'Por mês'),
  perMonthOneYear: L('Per month · 1-year term', 'Por mês · contrato de 1 ano'),
  ctaTalkRetainers: L('Talk retainers', 'Falar sobre mensalidade'),
  itemRoadmap90: L('90-day roadmap, in writing', 'Roteiro de 90 dias, por escrito'),
  itemWastedSpend: L('Wasted spend analysis', 'Análise de gasto desperdiçado'),
  itemPrioritySupport: L('Priority support, same-day answers', 'Suporte prioritário, respostas no mesmo dia'),
  stepTitles: {
    audit: L('Audit', 'Diagnóstico'),
    plan: L('Architecture', 'Plano'),
    build: L('Build', 'Implementação'),
    measure: L('Measure', 'Medição'),
  },
} as const

/** Audit → plan → build → measure: the four-step engagement every recurring
 *  service page walks through. The skeleton (jp marks, titles) is identical
 *  everywhere — only the narration differs per service. */
function engagementSteps(
  audit: CopySource<string>,
  plan: CopySource<string>,
  build: CopySource<string>,
  measure: CopySource<string>,
): CopySource<ServiceStep[]> {
  return [
    { jp: C('監査'), title: SHARED.stepTitles.audit, text: audit },
    { jp: C('設計'), title: SHARED.stepTitles.plan, text: plan },
    { jp: C('実装'), title: SHARED.stepTitles.build, text: build },
    { jp: C('計測'), title: SHARED.stepTitles.measure, text: measure },
  ]
}

/** An audit, sold once and delivered in two weeks. */
const AUDIT_PRICE = { priceBRL: 250, per: SHARED.perTwoWeeks } as const

/** The card price of a service sold on a term: the 1-year price, with the
 *  month-to-month price under it. */
function termCardPrice({ monthly }: typeof SEO_TERM_PRICING | typeof BACKLINKS_PRICING) {
  const { annual, monthly: monthToMonth } = monthly['pt-BR']
  return { priceBRL: annual, monthToMonthBRL: monthToMonth, per: SHARED.perMonthOneYear }
}

/** The technical SEO, GEO, social media and CRM services. */
const SEO_TERM_PRICE = termCardPrice(SEO_TERM_PRICING)

/** Work priced on request. */
const QUOTE_ONLY = { priceBRL: null, priceLabel: L('Quote only', 'Sob consulta') } as const

/** A service sold only as a subscription, at the SEO term price. The button opens Pricing with it ticked. */
const SUBSCRIPTION_OPTION = { ...SEO_TERM_PRICE, cta: L('Subscribe', 'Assinar') } as const

type StepCopy = readonly [jp: string, titleEn: string, titlePt: string, textEn: string, textPt: string]

/** Subscribe on the Pricing page, then the service's own steps. */
function subscriptionSteps(nameEn: string, namePt: string, ...steps: StepCopy[]): CopySource<ServiceStep[]> {
  const subscribe: StepCopy = [
    '契約',
    'Subscribe',
    'Assinatura',
    `Tick ${nameEn} on the Pricing page, choose a 1-year contract or month to month, and pay with Stripe.`,
    `Marque ${namePt} na página de Preços, escolha o contrato de 1 ano ou o mês a mês e pague pelo Stripe.`,
  ]
  return [subscribe, ...steps].map(([jp, titleEn, titlePt, textEn, textPt]) => ({
    jp: C(jp),
    title: L(titleEn, titlePt),
    text: L(textEn, textPt),
  }))
}

/** The page copy every service sold only as a subscription shares. */
const SUBSCRIPTION_ENTRY = {
  optionsLabel: SHARED.optionsLabel,
  optionsNoteStrong: L('On either term:', 'Nas duas modalidades:'),
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  contactLabel: SHARED.contactLabel,
  bookCall: SHARED.bookCall,
  seeOptions: SHARED.seeOptions,
} as const

/** A fixed-price retainer. The CTA goes to the contact form with its subject,
 *  unless the option also names the catalog service it is sold as. */
function retainerOption(option: Omit<CopySource<ServiceOption>, 'jp' | 'cta' | 'pricingAnchor'>): CopySource<ServiceOption> {
  return { jp: C('計測'), cta: SHARED.ctaTalkRetainers, pricingAnchor: null, ...option }
}

// ── technical-seo ───────────────────────────────────────────────────────────

const TECHNICAL_SEO_OPTIONS: CopySource<ServiceOption[]> = [
  {
    jp: C('監査'),
    name: L('The Audit', 'A Auditoria'),
    ...AUDIT_PRICE,
    desc: L(
      'A complete technical diagnosis with a prioritized fix list, so you know exactly what is blocking you and in what order to attack it.',
      'Um diagnóstico técnico completo com uma lista priorizada de correções, para você saber exatamente o que está te bloqueando e em que ordem atacar.',
    ),
    items: [
      L('Full crawl and log-file analysis', 'Rastreamento completo e análise de logs'),
      L('Core Web Vitals report, page by page', 'Relatório de Core Web Vitals, página por página'),
      L('Structured data and indexation review', 'Revisão de dados estruturados e indexação'),
      L('Prioritized fix list with effort estimates', 'Lista priorizada com estimativas de esforço'),
      SHARED.itemRoadmap90,
    ],
    cta: L('Start with the audit', 'Começar com a auditoria'),
    subject: C('Audit request'),
    topic: L('Technical SEO audit', 'Auditoria de SEO técnico'),
    pricingAnchor: null,
  },
  {
    flag: SHARED.flagRecommended,
    jp: C('設計'),
    name: L('Technical SEO', 'SEO Técnico'),
    ...SEO_TERM_PRICE,
    desc: L(
      'Technical fixes are included. Each month we check your site, rank the problems, and ship fixes in the code. You also get four articles a month, planned around your buyers’ questions, with writing, on-page editing, and internal links.',
      'As correções técnicas estão incluídas. Todo mês verificamos seu site, priorizamos os problemas e publicamos correções no código. Você também recebe quatro artigos por mês, planejados para responder às dúvidas dos seus compradores, com redação, edição on-page e links internos.',
    ),
    items: [
      L('Technical fixes included', 'Correções técnicas incluídas'),
      L('Monthly crawl for errors, redirects and indexing problems', 'Rastreamento mensal de erros, redirecionamentos e problemas de indexação'),
      L('Monthly Core Web Vitals check', 'Verificação mensal de Core Web Vitals'),
      L('Ranked fix list each month', 'Lista de correções priorizada todo mês'),
      L('4 articles per month', '4 artigos por mês'),
      L('Answer-first page briefs', 'Briefings de página answer-first'),
      L('On-page content written and edited', 'Conteúdo escrito e editado'),
      L('Internal linking built in', 'Linkagem interna embutida'),
      L('Schema attached to every page', 'Schema em cada página'),
      L('Monthly publishing cycle', 'Ciclo mensal de publicação'),
    ],
    cta: L('Subscribe', 'Assinar'),
    subject: C('Technical SEO request'),
    topic: L('Technical SEO', 'SEO técnico'),
    preselect: C('seo-content'),
  },
  {
    jp: C('検索'),
    name: C('Backlinks'),
    ...termCardPrice(BACKLINKS_PRICING),
    desc: L(
      'Authority earned from sites that matter: outreach, digital PR and linkable assets, with the source and the rationale reported for every placement.',
      'Autoridade conquistada de sites que importam: divulgação, relações públicas digitais e ativos linkáveis, com fonte e justificativa reportadas para cada colocação.',
    ),
    items: [
      L('Linkable asset production', 'Produção de ativos linkáveis'),
      L('Outreach and digital PR', 'Divulgação e relações públicas digitais'),
      L('Placement with rationale for each', 'Colocação com justificativa para cada uma'),
      L('Toxic link cleanup', 'Limpeza de links tóxicos'),
      L('Monthly authority report', 'Relatório mensal de autoridade'),
    ],
    cta: L('Start link building', 'Começar com link building'),
    subject: C('Backlinks request'),
    topic: C('Backlinks'),
    preselect: C('backlinks'),
  },
]

// Exported: the homepage process section reuses these exact steps (constants.ts).
export const TECHNICAL_SEO_STEPS: CopySource<ServiceStep[]> = engagementSteps(
  L(
    'Two weeks inside your data. We map every query you should own and everything blocking it.',
    'Entendemos sua oferta, cidades, concorrência e os bloqueios técnicos que impedem sua empresa de aparecer.',
  ),
  L(
    'A 90-day plan with named owners, projected impact and the order of operations. You approve it before we touch anything.',
    'Um plano priorizado com responsáveis, impacto esperado e a ordem de execução. Você aprova antes de mexermos em qualquer coisa.',
  ),
  L(
    'We ship. Code, content and campaigns in weekly releases you can verify yourself, not in a monthly PDF.',
    'Código, conteúdo, páginas e campanhas em ciclos semanais que você consegue acompanhar.',
  ),
  L(
    'Rankings, AI citations and revenue, reported monthly in plain English with the next quarter already planned.',
    'Visibilidade, contatos e oportunidades acompanhados com clareza, junto das próximas decisões.',
  ),
)

// ── geo ─────────────────────────────────────────────────────────────────────

const GEO_AUDIT: CopySource<ServiceOption> = {
  jp: C('監査'),
  name: L('The Citation Audit', 'Auditoria de Citações'),
  ...AUDIT_PRICE,
  desc: L(
    'Where the answer engines already quote you, where they should, and exactly what is blocking it.',
    'Onde os motores de resposta já te citam, onde deveriam e exatamente o que está bloqueando.',
  ),
  items: [
    L('Entity and brand mention map', 'Mapa de entidades e menções à marca'),
    L('Answer engine citation audit', 'Auditoria de citações nos motores de resposta'),
    L('Competitor citation comparison', 'Comparação de citações com concorrentes'),
    L('Prioritized content and entity plan', 'Plano priorizado de conteúdo e entidades'),
    SHARED.itemRoadmap90,
  ],
  cta: L('Start with the citation audit', 'Começar com a auditoria de citações'),
  subject: C('Citation audit request'),
  topic: L('Citation audit', 'Auditoria de citações'),
}

const GEO_RETAINER: CopySource<ServiceOption> = retainerOption({
  ...SEO_TERM_PRICE,
  name: L('Visibility Retainer', 'Plano Mensal de Visibilidade'),
  desc: L(
    'Continuous entity and content work so your citation share grows, and holds.',
    'Trabalho contínuo de entidades e conteúdo para sua participação em citações crescer e se manter.',
  ),
  items: [
    L('Monthly content and entity releases', 'Releases mensais de conteúdo e entidades'),
    L('Citation share tracking', 'Acompanhamento da participação em citações'),
    L('New question monitoring', 'Monitoramento de novas perguntas'),
    L('Quarterly strategy review', 'Revisão estratégica trimestral'),
    SHARED.itemPrioritySupport,
  ],
  subject: C('Visibility retainer inquiry'),
  topic: L('Visibility retainer', 'Plano mensal de visibilidade'),
  preselect: C('geo'),
})

const GEO_STEPS: CopySource<ServiceStep[]> = engagementSteps(
  L(
    'We map your entities, your existing citations and where the answer engines already mention you, then find where they should.',
    'Mapeamos suas entidades, citações existentes e onde os motores de resposta já mencionam você, e onde deveriam.',
  ),
  L(
    'An entity and content map: the questions buyers ask, who answers them today, and the page that should own each one.',
    'Um mapa de entidades e conteúdo: as perguntas que os compradores fazem, quem responde hoje e a página que deve ser dona de cada resposta.',
  ),
  L(
    'We write and structure the answers, deploy the schema and ship llms.txt so your content is legible to machines.',
    'Escrevemos e estruturamos as respostas, implantamos o schema e publicamos o llms.txt para seu conteúdo ser legível por máquinas.',
  ),
  L(
    'Citation share across ChatGPT, Perplexity and AI Overviews, reported monthly in plain English.',
    'Participação em citações em ChatGPT, Perplexity e AI Overviews, reportada mensalmente em linguagem simples.',
  ),
)

// ── web-development ─────────────────────────────────────────────────────────

const WEB_AUDIT: CopySource<ServiceOption> = {
  jp: C('監査'),
  name: L('The Build Audit', 'Auditoria do Site'),
  ...AUDIT_PRICE,
  desc: L(
    'A technical diagnosis of your current site or stack, with the fix list and rebuild options priced.',
    'Um diagnóstico técnico do seu site ou stack atual, com a lista de correções e as opções de reconstrução precificadas.',
  ),
  items: [
    L('Performance and vitals review', 'Revisão de performance e vitals'),
    L('Indexation and schema audit', 'Auditoria de indexação e schema'),
    L('Stack and CMS assessment', 'Avaliação de stack e CMS'),
    L('Rebuild vs fix recommendation', 'Recomendação entre reconstruir ou corrigir'),
    L('Budget with effort estimates', 'Orçamento com estimativas de esforço'),
  ],
  cta: L('Start with the build audit', 'Começar com a auditoria do site'),
  subject: C('Build audit request'),
  topic: L('Build audit', 'Auditoria do site'),
  // One-time diagnostic — there is no pricing section for it in the
  // website-plan checkout, so it must not inherit '#builds'.
  pricingAnchor: null,
}

// The build retainer has no catalog entry, so the package builder
// cannot sell it. Its CTA goes to the contact form with its subject.
const WEB_RETAINER: CopySource<ServiceOption> = retainerOption({
  priceBRL: 1450,
  per: SHARED.perMonth,
  name: L('Build Retainer', 'Evolução Mensal do Site'),
  desc: L(
    'Continuous development after launch: releases, experiments and CRO iteration.',
    'Desenvolvimento contínuo após o lançamento: releases, experimentos e iteração de conversão.',
  ),
  items: [
    L('Monthly release cycle', 'Ciclo mensal de releases'),
    L('CRO iteration and experiments', 'Iteração de conversão e experimentos'),
    L('Vitals and uptime monitoring', 'Monitoramento de vitals e uptime'),
    L('Content and landing page builds', 'Construção de conteúdo e landing pages'),
    SHARED.itemPrioritySupport,
  ],
  subject: C('Build retainer inquiry'),
  topic: L('Build retainer', 'Evolução mensal do site'),
})

const WEB_STEPS: CopySource<ServiceStep[]> = engagementSteps(
  L(
    'We review your stack, your Core Web Vitals and your indexation the way a search crawler would.',
    'Revisamos seu stack, seus Core Web Vitals e sua indexação da forma como um crawler faria.',
  ),
  L(
    'A build plan with performance budgets, semantic HTML and structured data locked in before a line is written.',
    'Um plano de build com orçamentos de performance, HTML semântico e dados estruturados travados antes de escrever uma linha.',
  ),
  L(
    'Design, code and CMS in weekly releases. You review the staging build before it launches.',
    'Design, código e CMS em releases semanais. Você revisa a versão de homologação antes do lançamento.',
  ),
  L(
    'Vitals, indexation and rankings tracked from launch, reported monthly in plain English.',
    'Vitals, indexação e rankings acompanhados desde o lançamento, reportados mensalmente em linguagem simples.',
  ),
)

// ── paid-search ─────────────────────────────────────────────────────────────

const ADS_AUDIT: CopySource<ServiceOption> = {
  jp: C('監査'),
  name: L('The Account Audit', 'Auditoria de Conta'),
  ...AUDIT_PRICE,
  desc: L(
    'A full account diagnosis: structure, keywords, landing pages and wasted spend, with the fixes ranked.',
    'Um diagnóstico completo da conta: estrutura, palavras-chave, landing pages e gasto desperdiçado, com as correções priorizadas.',
  ),
  items: [
    L('Account structure review', 'Revisão da estrutura da conta'),
    L('Keyword and match type map', 'Mapa de palavras-chave e tipos de correspondência'),
    SHARED.itemWastedSpend,
    L('Landing page assessment', 'Avaliação de landing pages'),
    L('90-day plan, in writing', 'Plano de 90 dias, por escrito'),
  ],
  cta: L('Start with the account audit', 'Começar com a auditoria de conta'),
  subject: C('Account audit request'),
  topic: L('Google Ads account audit', 'Auditoria de conta do Google Ads'),
  pricingAnchor: null,
}

const ADS_STEPS: CopySource<ServiceStep[]> = engagementSteps(
  L(
    'We open the account, the keyword map and the conversion data, and find where the budget is leaking.',
    'Abrimos a conta, o mapa de palavras-chave e os dados de conversão, e encontramos onde o orçamento está vazando.',
  ),
  L(
    'One plan across paid and organic: the same keyword map, named owners and a 90-day flight order.',
    'Um plano para pago e orgânico: o mesmo mapa de palavras-chave, responsáveis definidos e um plano de 90 dias.',
  ),
  L(
    'Account restructure, landing pages and feeds shipped in weekly releases you can verify yourself.',
    'Reestruturação de conta, landing pages e feeds entregues em releases semanais que você mesmo verifica.',
  ),
  L(
    'Spend, position and cost per lead reported weekly, with the organic work compounding alongside.',
    'Gasto, posição e custo por lead reportados semanalmente, com o trabalho orgânico compondo ao lado.',
  ),
)

// ── meta-ads ────────────────────────────────────────────────────────────────

const META_AUDIT: CopySource<ServiceOption> = {
  jp: C('監査'),
  name: L('The Meta Audit', 'Auditoria Meta'),
  ...AUDIT_PRICE,
  desc: L(
    'A full account diagnosis: structure, audiences, creative, tracking and wasted spend, with the fixes ranked.',
    'Um diagnóstico completo da conta: estrutura, públicos, criativos, rastreamento e gasto desperdiçado, com as correções priorizadas.',
  ),
  items: [
    L('Account and pixel review', 'Revisão de conta e pixel'),
    L('Audience and creative audit', 'Auditoria de públicos e criativos'),
    L('Conversion tracking check', 'Verificação do rastreamento de conversões'),
    SHARED.itemWastedSpend,
    L('90-day plan, in writing', 'Plano de 90 dias, por escrito'),
  ],
  cta: L('Start with the Meta audit', 'Começar com a auditoria Meta'),
  subject: C('Meta audit request'),
  topic: L('Meta audit', 'Auditoria Meta'),
  pricingAnchor: null,
}

const META_STEPS: CopySource<ServiceStep[]> = engagementSteps(
  L(
    'We open the account, the audience data and the conversion history, and find where the budget is leaking.',
    'Abrimos a conta, os dados de público e o histórico de conversões, e encontramos onde o orçamento está vazando.',
  ),
  L(
    'One plan across paid and organic: the same conversion map, named owners and a 90-day flight order.',
    'Um plano para pago e orgânico: o mesmo mapa de conversões, responsáveis definidos e um plano de 90 dias.',
  ),
  L(
    'Campaigns, creative and tracking shipped in weekly releases you can verify yourself.',
    'Campanhas, criativos e rastreamento entregues em releases semanais que você mesmo verifica.',
  ),
  L(
    'Spend, cost per lead and return reported weekly, with the organic work compounding alongside.',
    'Gasto, custo por lead e retorno reportados semanalmente, com o trabalho orgânico compondo ao lado.',
  ),
)

// ── social-media-management ─────────────────────────────────────────────────

const VIDEO_PRICE_CTA = L('Ask for a video price', 'Pedir preço de vídeo')

const SOCIAL_MEDIA_OPTIONS: CopySource<ServiceOption[]> = [
  {
    jp: C('投稿'),
    name: L('Social Media Management', 'Gestão de Redes Sociais'),
    ...SUBSCRIPTION_OPTION,
    desc: L(
      'We create and manage your posts for one monthly price, however many you need.',
      'Criamos e gerenciamos seus posts por um preço mensal, na quantidade de que você precisar.',
    ),
    items: [
      L('Unlimited post creation', 'Criação ilimitada de posts'),
      L('Unlimited post management', 'Gestão ilimitada de posts'),
      L('Still images at no extra cost', 'Imagens estáticas sem custo extra'),
    ],
    subject: C('Social media management request'),
    topic: L('Social media management', 'Gestão de redes sociais'),
    preselect: C('social-media-management'),
  },
  {
    jp: C('動画'),
    name: L('Videos', 'Vídeos'),
    ...QUOTE_ONLY,
    per: L('Priced separately', 'Cobrado à parte'),
    desc: L(
      'Tell us about the video you want in the contact form, and we will send you a price.',
      'Conte no formulário de contato qual vídeo você quer, e nós enviamos o preço.',
    ),
    items: [
      L('An extra to the monthly price', 'Um extra ao preço mensal'),
      L('Priced on request', 'Preço sob consulta'),
    ],
    cta: VIDEO_PRICE_CTA,
    subject: C('Social media video request'),
    topic: L('Social media videos', 'Vídeos para redes sociais'),
    pricingAnchor: null,
  },
]

const SOCIAL_MEDIA_STEPS: CopySource<ServiceStep[]> = subscriptionSteps(
  'Social Media Management',
  'Gestão de Redes Sociais',
  [
    '制作', 'Create', 'Criação',
    'We create your posts, with no limit on how many. Still images are included.',
    'Criamos seus posts, sem limite de quantidade. As imagens estáticas estão incluídas.',
  ],
  [
    '運用', 'Manage', 'Gestão',
    'We manage your posts too, and your monthly price stays the same however many there are.',
    'Também gerenciamos seus posts, e o preço mensal é o mesmo em qualquer quantidade.',
  ],
  [
    '動画', 'Add videos', 'Vídeos',
    'When you want a video, ask through the contact form. We price it separately from your subscription.',
    'Quando quiser um vídeo, peça pelo formulário de contato. O preço é separado da sua assinatura.',
  ],
)

// ── crm-management ──────────────────────────────────────────────────────────

// Exported: the homepage service card shows the same summary (constants.ts).
export const CRM_SUMMARY = L(
  'We set up Frappe CRM for free, then manage it for you every month. Changes and configuration are unlimited, and hosting is included in the monthly price.',
  'Implantamos o Frappe CRM de graça e depois fazemos a gestão todo mês. Alterações e configurações são ilimitadas, e a hospedagem está incluída no preço mensal.',
)

const CRM_OPTIONS: CopySource<ServiceOption[]> = [
  {
    jp: C('管理'),
    name: L('CRM Management', 'Gestão de CRM'),
    ...SUBSCRIPTION_OPTION,
    desc: L(
      'We set up Frappe CRM for free, then host it and manage it for one monthly price.',
      'Implantamos o Frappe CRM de graça, depois hospedamos e gerenciamos por um preço mensal.',
    ),
    items: [
      L('Free Frappe CRM setup', 'Implantação grátis do Frappe CRM'),
      L('Unlimited changes', 'Alterações ilimitadas'),
      L('Unlimited configuration', 'Configurações ilimitadas'),
      L('Hosting included', 'Hospedagem incluída'),
    ],
    subject: C('CRM management request'),
    topic: L('CRM management', 'Gestão de CRM'),
    preselect: C('crm-management'),
  },
]

const CRM_STEPS: CopySource<ServiceStep[]> = subscriptionSteps(
  'CRM Management',
  'Gestão de CRM',
  [
    '構築', 'Set up', 'Implantação',
    'We set up your Frappe CRM. You pay nothing for this step.',
    'Implantamos o seu Frappe CRM. Você não paga nada por esta etapa.',
  ],
  [
    '設定', 'Configure', 'Configuração',
    'Tell us what to change or configure, as many times as you need.',
    'Diga o que alterar ou configurar, quantas vezes precisar.',
  ],
  [
    '運用', 'Host and manage', 'Hospedagem e gestão',
    'We host your CRM and manage it. The monthly price covers both.',
    'Hospedamos e gerenciamos o seu CRM. O preço mensal cobre os dois.',
  ],
)

// ── ai-automation ───────────────────────────────────────────────────────────

const AI_STEPS: CopySource<ServiceStep[]> = [
  {
    jp: C('聞'),
    title: L('Discovery', 'Descoberta'),
    text: L(
      'A call to map the repetitive work, the tools involved and the measurable outcome you want.',
      'Uma chamada para mapear o trabalho repetitivo, as ferramentas envolvidas e o resultado mensurável que você quer.',
    ),
  },
  {
    jp: C('見積'),
    title: L('Proposal', 'Proposta'),
    text: L(
      'A fixed-price scope with the build plan, the timeline and what success looks like — before any commitment.',
      'Um escopo com preço fechado: plano de construção, cronograma e o que é sucesso — antes de qualquer compromisso.',
    ),
  },
  {
    jp: C('実装'),
    title: L('Build', 'Construção'),
    text: L(
      'We build in your stack, integrate with your tools and test with real data.',
      'Construímos no seu stack, integramos com as suas ferramentas e testamos com dados reais.',
    ),
  },
  {
    jp: C('渡'),
    title: L('Handover', 'Entrega'),
    text: L(
      'Docs, training and support after launch, so the automation runs without us in the room.',
      'Documentação, treinamento e suporte após o lançamento, para a automação rodar sem a nossa presença.',
    ),
  },
]

// ── assembled service copy ──────────────────────────────────────────────────

const TECHNICAL_SEO_ENTRY: CopySource<ServiceContent> = {
  navLabel: L('Technical SEO', 'SEO técnico e local'),
  navJp: C('技術'),
  kicker: L('Service · Technical SEO', 'Serviço · SEO técnico e local'),
  promise: L('Technical search foundations, delivered in code', 'Fundamentos técnicos de busca, entregues no código'),
  hero: [L('Technical', 'SEO técnico'), L('SEO.', 'e local.')],
  sub: L(
    'Crawl architecture, Core Web Vitals, structured data and indexation control, fixed where the problem actually lives: in the code.',
    'Arquitetura de rastreamento, Core Web Vitals, dados estruturados e controle de indexação, corrigidos onde o problema realmente está: no código.',
  ),
  optionsLabel: SHARED.optionsLabel,
  optionsHeading: L('Choose how we start.', 'Escolha como começar.'),
  optionsLead: L(
    'Order the audit once, or subscribe to Technical SEO or backlinks and pay by the month.',
    'Peça a auditoria uma única vez ou assine SEO técnico ou backlinks e pague por mês.',
  ),
  options: TECHNICAL_SEO_OPTIONS,
  optionsNote: SHARED.optionsNote,
  optionsNoteStrong: SHARED.optionsNoteStrong,
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  steps: TECHNICAL_SEO_STEPS,
  auditCta: L('Start with an audit', 'Comece com um diagnóstico'),
  contactLabel: SHARED.contactLabel,
  contactHeading: L('Stop losing customers to the answer box.', 'Pare de perder clientes para quem aparece primeiro.'),
  contactSub: SHARED.contactSub,
  bookCall: SHARED.bookCall,
  seeOptions: SHARED.seeOptions,
}

const CORE_WEB_VITALS_ENTRY: CopySource<SubserviceContent> = {
  navLabel: C('Core Web Vitals'),
  navJp: C('計測'),
  optionsLabel: L('Price', 'Valor'),
  optionsHeading: L('One price for the optimization.', 'Um preço pela otimização.'),
  optionsLead: L(
    'You pay once, for one site. Andrew tests your pages, fixes them and tests them again.',
    'Você paga uma vez, por um site. Andrew testa suas páginas, corrige e testa de novo.',
  ),
  options: [
    {
      jp: C('計測'),
      name: L('Core Web Vitals optimization', 'Otimização de Core Web Vitals'),
      priceBRL: CORE_WEB_VITALS_PRICE,
      per: L('One time', 'Pagamento único'),
      desc: L(
        'Near-perfect Core Web Vitals, fixed in your code by Andrew.',
        'Core Web Vitals quase perfeitos, corrigidos no código pelo Andrew.',
      ),
      items: [
        L('Tests on phone and desktop', 'Testes no celular e no computador'),
        L('Loading fixes (LCP)', 'Correções de carregamento (LCP)'),
        L('Response fixes (INP)', 'Correções de resposta (INP)'),
        L('Layout shift fixes (CLS)', 'Correções de estabilidade visual (CLS)'),
        L('Results from before and after', 'Resultados de antes e depois'),
        L('A written list of what changed', 'Uma lista por escrito do que mudou'),
      ],
      cta: L('Optimize my site', 'Otimizar meu site'),
      subject: C('Core Web Vitals optimization request'),
      topic: L('Core Web Vitals optimization', 'Otimização de Core Web Vitals'),
      pricingAnchor: null,
    },
  ],
  optionsNoteStrong: L('Who does the work:', 'Quem faz o trabalho:'),
  optionsNote: L('you deal with Andrew from the first test to the last.', 'você fala com o Andrew do primeiro teste ao último.'),
}

const GEO_ENTRY: CopySource<ServiceContent> = {
  navLabel: C('GEO'),
  navJp: C('生成'),
  kicker: L('Service · GEO', 'Serviço · GEO'),
  promise: L('Structured content for answer engines', 'Conteúdo estruturado para motores de resposta'),
  hero: [L('Be the', 'Seja a'), L('answer.', 'resposta.')],
  sub: L(
    'Generative Engine Optimization. We structure your content, entities and authority signals so ChatGPT, Perplexity and Google AI Overviews quote you by name when your buyers ask.',
    'Otimização para Motores Generativos (GEO). Estruturamos seu conteúdo, entidades e sinais de autoridade para ChatGPT, Perplexity e AI Overviews do Google citarem você pelo nome quando seus compradores perguntam.',
  ),
  optionsLabel: SHARED.optionsLabel,
  optionsHeading: L('Get into the answer, not under it.', 'Entre na resposta, não fique embaixo dela.'),
  optionsLead: L(
    'Two ways to start. Every option ends with work you can check yourself.',
    'Duas formas de começar. Toda opção termina com um trabalho que você mesmo pode conferir.',
  ),
  options: [GEO_AUDIT, GEO_RETAINER],
  optionsNote: SHARED.optionsNote,
  optionsNoteStrong: SHARED.optionsNoteStrong,
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  steps: GEO_STEPS,
  auditCta: L('Start with the citation audit', 'Comece com a auditoria de citações'),
  contactLabel: SHARED.contactLabel,
  contactHeading: L('Be the name the answer engines quote.', 'Seja o nome que os motores de resposta citam.'),
  contactSub: SHARED.contactSub,
  bookCall: SHARED.bookCall,
  seeOptions: SHARED.seeOptions,
}

const WEB_DEVELOPMENT_ENTRY: CopySource<ServiceContent> = {
  navLabel: L('Web Development', 'Sites e landing pages'),
  navJp: C('開発'),
  kicker: L('Service · Web Development', 'Serviço · Sites e landing pages'),
  promise: L('Sites built with search foundations from the first commit', 'Sites construídos com fundamentos de busca desde o primeiro commit'),
  hero: [L('Built to', 'Construído'), L('rank.', 'para ranquear.')],
  sub: L(
    'Svelte and Astro builds where performance budgets, semantic HTML and structured data are requirements, not afterthoughts. Migrations planned around ranking risk — redirects, QA and monitoring built in.',
    'Sites em Astro e apps em Svelte, rápidos e fáceis de encontrar no Google desde o primeiro dia. Migrações planejadas em torno do risco de ranking — redirecionamentos, QA e monitoramento incluídos.',
  ),
  optionsLabel: SHARED.optionsLabel,
  optionsHeading: L('Build it right, with search foundations from day one.', 'Construa certo, com fundamentos de busca desde o dia um.'),
  optionsLead: L(
    'Two ways to engage, one standard of work. Every build ships with performance budgets, semantic HTML and structured data included.',
    'Duas formas de trabalhar com a gente, com o mesmo padrão. Toda construção entrega orçamentos de performance, HTML semântico e dados estruturados incluídos.',
  ),
  options: [WEB_AUDIT, WEB_RETAINER],
  optionsNote: SHARED.optionsNote,
  optionsNoteStrong: SHARED.optionsNoteStrong,
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  steps: WEB_STEPS,
  auditCta: L('Start with the build audit', 'Comece com a auditoria do site'),
  contactLabel: SHARED.contactLabel,
  contactHeading: L('Sites built with search foundations from the first commit.', 'Sites construídos com fundamentos de busca desde o primeiro commit.'),
  contactSub: SHARED.contactSub,
  bookCall: SHARED.bookCall,
  seeOptions: SHARED.seeOptions,
  pricingAnchor: C('#builds'),
}

const PAID_SEARCH_ENTRY: CopySource<ServiceContent> = {
  navLabel: L('Paid Search', 'Google Ads'),
  navJp: C('広告'),
  kicker: L('Service · Paid Search', 'Serviço · Google Ads'),
  promise: L('Buy the clicks you cannot win yet', 'Compre os cliques que você ainda não consegue ganhar'),
  hero: [L('Own the', 'Seja dono'), L('clicks.', 'dos cliques.')],
  sub: L(
    'Google Ads managed against the same keyword map as your organic strategy. One plan, two channels, one set of numbers.',
    'Google Ads gerenciado com o mesmo mapa de palavras-chave da sua estratégia orgânica. Um plano, dois canais, os mesmos números.',
  ),
  optionsLabel: SHARED.optionsLabel,
  optionsHeading: L('Spend that compounds, not burns.', 'Investimento que rende mês após mês.'),
  optionsLead: L(
    'Start with the audit. Every option runs on the same keyword map as your organic strategy, so the channels reinforce each other.',
    'Comece com a auditoria. Toda opção roda no mesmo mapa de palavras-chave da sua estratégia orgânica, para os canais se reforçarem.',
  ),
  options: [ADS_AUDIT],
  optionsNote: SHARED.optionsNote,
  optionsNoteStrong: SHARED.optionsNoteStrong,
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  steps: ADS_STEPS,
  auditCta: L('Start with the account audit', 'Comece com a auditoria de conta'),
  contactLabel: SHARED.contactLabel,
  contactHeading: L('Ad spend with measured results and stated limits.', 'Gasto em anúncios com resultados medidos e limites declarados.'),
  contactSub: SHARED.contactSub,
  bookCall: SHARED.bookCall,
  seeOptions: SHARED.seeOptions,
}

const META_ADS_ENTRY: CopySource<ServiceContent> = {
  navLabel: C('Meta Ads'),
  navJp: C('広告'),
  kicker: L('Service · Meta Ads', 'Serviço · Meta Ads'),
  promise: L('Buy the attention you cannot win yet', 'Compre a atenção que você ainda não consegue ganhar'),
  hero: [L('Reach', 'Alcance'), L('that converts.', 'que converte.')],
  sub: L(
    'Facebook and Instagram campaigns managed against the same keyword and conversion data as your organic strategy. One plan, two channels, one set of numbers.',
    'Campanhas no Facebook e Instagram gerenciadas contra os mesmos dados de palavras-chave e conversão da sua estratégia orgânica. Um plano, dois canais, os mesmos números.',
  ),
  optionsLabel: SHARED.optionsLabel,
  optionsHeading: L('Spend where the eyes are.', 'Anuncie onde seu público está.'),
  optionsLead: L(
    'Start with the audit. Every option runs on the same conversion and audience data as the rest of your strategy, so the channels reinforce each other.',
    'Comece com a auditoria. Toda opção roda nos mesmos dados de conversão e público do restante da sua estratégia, para os canais se reforçarem.',
  ),
  options: [META_AUDIT],
  optionsNote: SHARED.optionsNote,
  optionsNoteStrong: SHARED.optionsNoteStrong,
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  steps: META_STEPS,
  auditCta: L('Start with the Meta audit', 'Comece com a auditoria Meta'),
  contactLabel: SHARED.contactLabel,
  contactHeading: L('Turn scroll into revenue.', 'Transforme atenção em vendas.'),
  contactSub: SHARED.contactSub,
  bookCall: SHARED.bookCall,
  seeOptions: SHARED.seeOptions,
}

const SOCIAL_MEDIA_ENTRY: CopySource<ServiceContent> = {
  ...SUBSCRIPTION_ENTRY,
  navLabel: L('Social Media Management', 'Gestão de Redes Sociais'),
  navJp: C('運用'),
  kicker: L('Service · Social Media Management', 'Serviço · Gestão de Redes Sociais'),
  promise: L('Unlimited posts for one monthly price', 'Posts ilimitados por um preço mensal'),
  hero: [L('Social media', 'Gestão de'), L('management.', 'redes sociais.')],
  sub: L(
    'We create and manage your social media posts, with no limit on how many. Still images are included at no extra cost. Videos are extra and priced separately.',
    'Criamos e gerenciamos os posts das suas redes sociais, sem limite de quantidade. Imagens estáticas estão incluídas sem custo extra. Vídeos são um extra, cobrado à parte.',
  ),
  optionsHeading: L('Post as much as you need.', 'Publique o quanto precisar.'),
  optionsLead: L(
    'Subscribe for a year or go month to month. If you want a video, ask us for a price.',
    'Assine por um ano ou mês a mês. Se quiser um vídeo, peça o preço.',
  ),
  options: SOCIAL_MEDIA_OPTIONS,
  optionsNote: L(
    'unlimited posts and still images are part of the monthly price.',
    'posts ilimitados e imagens estáticas fazem parte do preço mensal.',
  ),
  steps: SOCIAL_MEDIA_STEPS,
  auditCta: VIDEO_PRICE_CTA,
  contactHeading: L('Hand us your social media posts.', 'Deixe seus posts com a gente.'),
  contactSub: L(
    'Use the contact form to ask about the service or get a price for a video.',
    'Use o formulário de contato para tirar dúvidas sobre o serviço ou pedir o preço de um vídeo.',
  ),
}

const CRM_ENTRY: CopySource<ServiceContent> = {
  ...SUBSCRIPTION_ENTRY,
  navLabel: L('CRM Management', 'Gestão de CRM'),
  navJp: C('顧客'),
  kicker: L('Service · CRM Management', 'Serviço · Gestão de CRM'),
  promise: L('Free Frappe CRM setup, unlimited changes', 'Implantação grátis do Frappe CRM, alterações ilimitadas'),
  hero: [L('CRM', 'Gestão'), L('management.', 'de CRM.')],
  sub: CRM_SUMMARY,
  optionsHeading: L('Change it as often as you need.', 'Altere quantas vezes precisar.'),
  optionsLead: L(
    'Subscribe for a year or go month to month. We set up your CRM for free.',
    'Assine por um ano ou mês a mês. Implantamos o seu CRM de graça.',
  ),
  options: CRM_OPTIONS,
  optionsNote: L(
    'unlimited changes and configuration, plus hosting, are part of the monthly price.',
    'alterações e configurações ilimitadas e a hospedagem fazem parte do preço mensal.',
  ),
  steps: CRM_STEPS,
  auditCta: L('Ask about CRM management', 'Tirar dúvidas sobre o CRM'),
  contactHeading: L('Let us run your CRM.', 'Deixe seu CRM com a gente.'),
  contactSub: L(
    'Use the contact form to ask about the service or tell us how you want your CRM configured.',
    'Use o formulário de contato para tirar dúvidas sobre o serviço ou contar como você quer o seu CRM.',
  ),
}

const AI_AUTOMATION_ENTRY: CopySource<ServiceContent> = {
  navLabel: L('AI Automation', 'Automação com IA'),
  navJp: C('自動'),
  kicker: L('Service · AI Automation', 'Serviço · Automação com IA'),
  promise: L('Make the busywork run itself', 'Deixe o trabalho repetitivo rodar sozinho'),
  hero: [L('Automate the', 'Automatize o'), L('repetitive.', 'repetitivo.')],
  sub: L(
    'AI automation and workflow engineering: agents, integrations and internal tools that do the repetitive work, scoped and quoted per project.',
    'Automação com IA e engenharia de fluxos: agentes, integrações e ferramentas internas que eliminam o trabalho repetitivo — escopados e orçados sob consulta.',
  ),
  optionsLabel: L('Scope', 'Escopo'),
  optionsHeading: L('Quoted to your workflow.', 'Orçado para o seu fluxo.'),
  optionsLead: L(
    'Every automation project is scoped to your stack and your team, then quoted — no generic packages, no one-size-fits-all.',
    'Todo projeto de automação é escopado para o seu stack e o seu time, e então orçado — sem pacotes genéricos, sem tamanho único.',
  ),
  options: [
    {
      jp: C('自動'),
      name: L('Custom Automation', 'Automação Sob Medida'),
      ...QUOTE_ONLY,
      per: L('Scoped per project', 'Escopado por projeto'),
      desc: L(
        'Agents, integrations and internal tools that remove repetitive work from your operations.',
        'Agentes, integrações e ferramentas internas que removem trabalho repetitivo das suas operações.',
      ),
      items: [
        L('Discovery call and workflow map', 'Chamada de descoberta e mapa de fluxos'),
        L('Scoped proposal with a fixed price', 'Proposta escopada com preço fechado'),
        L('Built in your stack, with your tools', 'Construído no seu stack, com as suas ferramentas'),
        L('Handover with docs and training', 'Entrega com documentação e treinamento'),
        L('Support after launch', 'Suporte após o lançamento'),
      ],
      cta: L('Request a quote', 'Solicitar orçamento'),
      subject: C('AI automation quote request'),
      topic: L('AI automation', 'Automação com IA'),
    },
  ],
  optionsNote: L('a straight answer if we are not the right fit.', 'uma resposta direta se não formos a escolha certa.'),
  optionsNoteStrong: L('Every quote:', 'Todo orçamento:'),
  processLabel: SHARED.processLabel,
  processHeading: SHARED.processHeading,
  steps: AI_STEPS,
  auditCta: L('Request a quote', 'Solicitar orçamento'),
  contactLabel: SHARED.contactLabel,
  contactHeading: L('What should run itself?', 'O que deveria rodar sozinho?'),
  contactSub: SHARED.contactSub,
  bookCall: SHARED.bookCall,
  seeOptions: L('See how it works', 'Veja como funciona'),
}

type ServicePageContent = Record<ServiceId, ServiceContent> & Record<SubserviceId, SubserviceContent>

const SERVICE_CONTENT_SOURCE: CopySource<ServicePageContent> = {
  'technical-seo': TECHNICAL_SEO_ENTRY,
  'core-web-vitals': CORE_WEB_VITALS_ENTRY,
  geo: GEO_ENTRY,
  'web-development': WEB_DEVELOPMENT_ENTRY,
  'paid-search': PAID_SEARCH_ENTRY,
  'meta-ads': META_ADS_ENTRY,
  'social-media-management': SOCIAL_MEDIA_ENTRY,
  'crm-management': CRM_ENTRY,
  'ai-automation': AI_AUTOMATION_ENTRY,
}

export const SERVICE_CONTENT: Record<Locale, ServicePageContent> = {
  'en-US': resolveCopy<ServicePageContent>(SERVICE_CONTENT_SOURCE, 'en-US'),
  'pt-BR': resolveCopy<ServicePageContent>(SERVICE_CONTENT_SOURCE, 'pt-BR'),
}

export function serviceForPath(pathname: string): ServicePageId | undefined {
  // Only the two real namespaces resolve: /services/<slug> (en-US) and
  // /pt-br/servicos/<slug> (pt-BR), plus each subservice under its parent. Mixed forms like /pt-br/services/x or
  // /servicos/x must not resolve to a service.
  const path = normalizePath(pathname)
  return SERVICE_PAGE_IDS.find((id) => Object.values(SERVICE_ROUTES[id]).some((route) => normalizePath(route) === path))
}

/**
 * Resolves a [slug] route param of one locale: a slug can differ between
 * languages, and each one exists only under its own language's path. Kept
 * isomorphic (no @sveltejs/kit imports) so the edge bundle can keep importing
 * this module — the [slug] loaders call it and raise 404 themselves.
 */
export function resolveServiceSlug(locale: Locale, slug: string): ServiceId | undefined {
  return SERVICE_IDS.find((id) => SERVICE_ROUTES[id][locale].split('/').at(-2) === slug)
}

export function serviceNavigation(locale: Locale) {
  return SERVICE_PAGE_IDS.map((id) => ({
    id,
    sub: isSubservice(id),
    to: SERVICE_ROUTES[id][locale],
    label: SERVICE_CONTENT[locale][id].navLabel,
    jp: SERVICE_CONTENT[locale][id].navJp,
  }))
}
