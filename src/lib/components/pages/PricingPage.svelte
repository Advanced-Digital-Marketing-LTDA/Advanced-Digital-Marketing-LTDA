<script lang="ts">
  /** Prices of the monthly services: the package builder, then the website and app plans. */
  import { getContext, onMount } from 'svelte'
  import { page } from '$app/state'
  import { SITE_MOTION, type SiteMotion } from '$lib/client/site-motion'
  import { setupReveals } from '$lib/client/reveal'
  import { CHROME_COPY, PAGE_JP, type Locale } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import { preselectedServices } from '$lib/services'
  import PlanPricing from './PlanPricing.svelte'
  import SubscribeSection from './SubscribeSection.svelte'

  let { locale }: { locale: Locale } = $props()

  type PricingCopy = {
    hero: [string, string]
    sub: string
  }
  const copy: CopySource<PricingCopy> = {
    hero: [L('Pricing for', 'Preços de'), L('SEO, GEO and ads.', 'SEO, GEO e anúncios.')],
    sub: L(
      'Pick the services you need and see your monthly total before you pay.',
      'Escolha os serviços de que você precisa e veja o total mensal antes de pagar.',
    ),
  }
  let text = $derived(resolveCopy<PricingCopy>(copy, locale))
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

  <PlanPricing {locale} product="website" />

  <PlanPricing {locale} product="app" />
</div>
