<script lang="ts">
  import { getContext, onMount } from 'svelte'
  import { SITE_MOTION, type SiteMotion } from '$lib/client/site-motion'
  import { setupReveals } from '$lib/client/reveal'
  import { SERVICES, formatOptionPrice, formatPrice, getService, monthlyPrice, type CatalogServiceId } from '$lib/catalog'
  import {
    SERVICE_CONTENT,
    SERVICE_IDS,
    SERVICE_ROUTES,
    SERVICE_SUBSCRIPTIONS,
    type ServiceId,
  } from '$lib/services'
  import { PLAN_TIERS, formatPlanPrice, planName, planPrice } from '$lib/plans'
  import type { Locale } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import { words } from '$lib/text'
  import PackageCta from './PackageCta.svelte'
  import PlanPricing from './PlanPricing.svelte'

  let { locale }: { locale: Locale } = $props()

  const copy = {
    'en-US': {
      kicker: 'Services',
      heading: 'Every channel, one standard of work.',
      sub: 'Search visibility, paid media, social media, CRM, web and AI automation. Subscribe monthly to the mix that fits, or engage per project — monthly subscriptions are billed securely through Stripe.',
      sectionHeading: 'Pick a service',
      month: 'month',
      monthly: 'Monthly subscription',
      quoteOnly: 'Quote only',
      adsLine: '5% of ad spend ($100 min)',
      view: 'View service',
    },
    'pt-BR': {
      kicker: 'Serviços',
      heading: 'Todo canal, um padrão de trabalho.',
      sub: 'Visibilidade em busca, mídia paga, redes sociais, CRM, web e automação com IA. Assine mensalmente a combinação que faz sentido para você, ou contrate por projeto — o Stripe cobra as assinaturas mensais com segurança.',
      sectionHeading: 'Escolha um serviço',
      month: 'mês',
      monthly: 'Assinatura mensal',
      quoteOnly: 'Sob consulta',
      adsLine: '5% do investimento (mín. R$\u00a0250)',
      view: 'Ver serviço',
    },
  } as const

  type PlanSummaryCopy = Record<'from' | 'annualTerm', string>
  const planSummaryCopy: CopySource<PlanSummaryCopy> = {
    from: L('From', 'A partir de'),
    annualTerm: L('Monthly subscription · 1-year term', 'Assinatura mensal · contrato de 1 ano'),
  }

  let text = $derived(copy[locale])
  let planSummary = $derived(resolveCopy<PlanSummaryCopy>(planSummaryCopy, locale))
  const motion = getContext<SiteMotion>(SITE_MOTION)

  onMount(() => {
    motion.registerHero()
    return setupReveals()
  })

  type SubscriptionDisplay = { name: string; detail: string }

  const perMonth = (price: string): string => `${price}/${text.month}`

  /** The lowest monthly price of a catalog service: the 1-year term, or the ads fee rule. */
  function catalogPrice(id: CatalogServiceId): string {
    const { pricing } = SERVICES[id]
    if (pricing.kind === 'quote') return text.quoteOnly
    if (pricing.kind === 'ads-spend') return text.adsLine
    if (pricing.kind === 'one-time') return formatPrice(locale, pricing.price[locale])
    return perMonth(formatPrice(locale, monthlyPrice(pricing, locale, 'annual', 0)))
  }

  function subscriptionDisplays(id: ServiceId): SubscriptionDisplay[] {
    if (id === 'web-development') {
      return PLAN_TIERS.map((plan) => ({
        name: planName(locale, 'website', plan),
        detail: perMonth(formatPlanPrice(locale, planPrice(locale, 'website', plan, 'annual'))),
      }))
    }
    return SERVICE_SUBSCRIPTIONS[id].map((sid) => ({ name: SERVICES[sid].name[locale], detail: catalogPrice(sid) }))
  }

  /** The option a page sells on a 1-year term, whose price opens the card. */
  const termOption = (id: ServiceId) => SERVICE_CONTENT[locale][id].options.find((option) => option.monthToMonthBRL !== undefined)

  function packagePrice(id: ServiceId): string | undefined {
    if (id === 'web-development') {
      return `${planSummary.from} ${perMonth(formatPlanPrice(locale, planPrice(locale, 'website', 'maintenance', 'annual')))}`
    }
    const price = termOption(id)?.priceBRL
    if (price) return `${planSummary.from} ${perMonth(formatOptionPrice(locale, price))}`
    const [first] = SERVICE_SUBSCRIPTIONS[id]
    return first && catalogPrice(first)
  }

  /** The line under the price: what the buyer pays for and on which term. */
  function pricingNote(id: ServiceId): string {
    if (isQuoteOnly(id)) return SERVICE_CONTENT[locale][id].options[0].per
    return id === 'web-development' || termOption(id) ? planSummary.annualTerm : text.monthly
  }

  function isQuoteOnly(id: ServiceId): boolean {
    return getService(id)?.pricing.kind === 'quote'
  }
</script>

<div class="index-home service-page services-index">
  <section class="hero index-hero" class:hero-revealed={motion.state.hero === 'revealed'}>
    <div class="sec-inner hero-inner">
      <div class="hero-kick">
        <span class="jp" data-hero-reveal style="--hero-delay:0ms">「業務」</span>
        <span class="en" data-hero-reveal style="--hero-delay:60ms">{text.kicker}</span>
      </div>
      <p class="hero-line1" data-hero-reveal style="--hero-delay:120ms">{text.kicker}<b>.</b></p>
      <h1 class="hero-h1">
        <span class="h-mask"><span class="h-line" data-hero-reveal style="--hero-delay:180ms">{text.heading.split(' ')[0]}</span></span>
        <span class="h-mask"><span class="h-line" data-hero-reveal style="--hero-delay:270ms"><em>{text.heading.split(' ').slice(1).join(' ')}</em></span></span>
      </h1>
      <div class="hero-row">
        <p class="hero-sub" data-hero-reveal style="--hero-delay:440ms">{text.sub}</p>
      </div>
    </div>
  </section>

  <section class="paper-sec" id="services-list">
    <div class="kanji ink-stroke" style="left:-6vw;bottom:-10%" aria-hidden="true">業務</div>
    <div class="sec-inner">
      <span class="sec-jp rise">{text.kicker}<span class="font-jp">業務</span></span>
      <h2 class="shear">{#each words(text.sectionHeading) as word, i}<span class="w">{word}{i < words(text.sectionHeading).length - 1 ? ' ' : ''}</span>{/each}</h2>
      <div class="opt-grid">
        {#each SERVICE_IDS as id (id)}
          {@const content = SERVICE_CONTENT[locale][id]}
          {@const displays = subscriptionDisplays(id)}
          {@const price = packagePrice(id)}
          <article class="opt">
            <span class="opt-jp font-jp">{content.navJp}</span>
            <h3 class="opt-name">{content.navLabel}</h3>
            {#if price}
              <p class="opt-price">{price}</p>
            {:else if isQuoteOnly(id)}
              <p class="opt-price">{text.quoteOnly}</p>
            {/if}
            <p class="opt-per">{pricingNote(id)}</p>
            <p class="opt-desc">{content.sub}</p>
            {#if displays.length > 0}
              <ul class="opt-list">
                {#each displays as display (display.name)}
                  <li><b>{display.name}</b><span>{display.detail}</span></li>
                {/each}
              </ul>
            {/if}
            <a class="btn btn-ghost-ink" href={SERVICE_ROUTES[id][locale]}>{text.view}</a>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <PlanPricing {locale} product="website" />

  <PlanPricing {locale} product="app" />

  <PackageCta {locale} />
</div>
