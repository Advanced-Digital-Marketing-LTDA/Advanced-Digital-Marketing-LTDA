<script lang="ts">
  /** Prices of the monthly services: the package builder, then the way to the website and app plans. */
  import { getContext, onMount } from 'svelte'
  import { page } from '$app/state'
  import { SITE_MOTION, type SiteMotion } from '$lib/client/site-motion'
  import { setupReveals } from '$lib/client/reveal'
  import { CHROME_COPY, PAGE_JP, type Locale } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import { formatPlanPrice, planPrice, type PlanProduct } from '$lib/plans'
  import { preselectedServices, SERVICE_ROUTES } from '$lib/services'
  import { words } from '$lib/text'
  import SubscribeSection from './SubscribeSection.svelte'

  let { locale }: { locale: Locale } = $props()

  const planFrom = (on: Locale, product: PlanProduct): string => formatPlanPrice(on, planPrice(on, product, 'maintenance', 'annual'))

  type PricingCopy = {
    hero: [string, string]
    sub: string
    plans: Record<'heading' | 'text' | 'button', string>
  }
  const copy: CopySource<PricingCopy> = {
    hero: [L('Pricing for', 'Preços de'), L('SEO, GEO and ads.', 'SEO, GEO e anúncios.')],
    sub: L(
      'Pick the services you need and see your monthly total before you pay.',
      'Escolha os serviços de que você precisa e veja o total mensal antes de pagar.',
    ),
    plans: {
      heading: L('Need a website or an app?', 'Precisa de um site ou app?'),
      text: L(
        `Website plans start at ${planFrom('en-US', 'website')} a month and app plans at ${planFrom('en-US', 'app')} on a 1-year term. The site or app is included.`,
        `Os planos de site começam em ${planFrom('pt-BR', 'website')} por mês e os de app em ${planFrom('pt-BR', 'app')}, no contrato de 1 ano. O site ou app está incluído.`,
      ),
      button: L('See website and app plans', 'Ver planos de site e app'),
    },
  }
  let text = $derived(resolveCopy<PricingCopy>(copy, locale))
  let planWords = $derived(words(text.plans.heading))
  // Derived from the parameter's text, so an in-page link (the skip link) keeps the buyer's own ticks.
  let requested = $derived(page.url.searchParams.get('preselect'))
  let preselect = $derived(preselectedServices(requested))

  const motion = getContext<SiteMotion>(SITE_MOTION)

  onMount(() => {
    motion.registerHero()
    return setupReveals()
  })
</script>

<div class="index-home service-page">
  <section class="hero index-hero" class:hero-revealed={motion.state.hero === 'revealed'}>
    <div class="sec-inner hero-inner">
      <div class="hero-kick">
        <span class="jp" data-hero-reveal style="--hero-delay:0ms">「{PAGE_JP.pricing}」</span>
        <span class="en" data-hero-reveal style="--hero-delay:60ms">{CHROME_COPY[locale].navigation.pricing}</span>
      </div>
      <h1 class="hero-h1">
        <span class="h-mask"><span class="h-line" data-hero-reveal style="--hero-delay:180ms">{text.hero[0]}</span></span>
        <span class="h-mask"><span class="h-line" data-hero-reveal style="--hero-delay:270ms"><em>{text.hero[1]}</em></span></span>
      </h1>
      <div class="hero-row">
        <p class="hero-sub" data-hero-reveal style="--hero-delay:440ms">{text.sub}</p>
      </div>
    </div>
  </section>

  <SubscribeSection {locale} {preselect} />

  <section class="paper-sec build-panel">
    <div class="sec-inner">
      <h2 class="shear">{#each planWords as word, i}<span class="w">{word}{i < planWords.length - 1 ? ' ' : ''}</span>{/each}</h2>
      <p class="sec-lead rise">{text.plans.text}</p>
      <a class="btn btn-solid" href={`${SERVICE_ROUTES['web-development'][locale]}#builds`}>{text.plans.button}</a>
    </div>
  </section>
</div>
