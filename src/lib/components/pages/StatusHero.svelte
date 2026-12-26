<script lang="ts">
  /** One-screen page that states an outcome: the payment results and the error page. */
  import { getContext, onMount } from 'svelte'
  import { SITE_MOTION, type SiteMotion } from '$lib/client/site-motion'
  import { setupReveals } from '$lib/client/reveal'

  let {
    jp,
    backdrop,
    kicker,
    opener,
    heading,
    text,
    detail,
    links,
  }: {
    jp: string
    backdrop?: string
    kicker: string
    opener?: string
    heading: readonly [string, string]
    text: string
    detail?: string
    /** The first link is the main one. */
    links: readonly { to: string; label: string }[]
  } = $props()

  const motion = getContext<SiteMotion>(SITE_MOTION)

  onMount(() => {
    motion.registerHero()
    return setupReveals()
  })
</script>

<div class="index-home service-page">
  <section class="hero index-hero" class:hero-revealed={motion.state.hero === 'revealed'}>
    {#if backdrop}<div class="kanji ink-stroke" style="left:-6vw;bottom:-10%" aria-hidden="true">{backdrop}</div>{/if}
    <div class="sec-inner hero-inner">
      <div class="hero-kick">
        <span class="jp" data-hero-reveal style="--hero-delay:0ms">「{jp}」</span>
        <span class="en" data-hero-reveal style="--hero-delay:60ms">{kicker}</span>
      </div>
      <p class="hero-line1" data-hero-reveal style="--hero-delay:120ms">{#if opener}{opener}<b>.</b>{/if}</p>
      <h1 class="hero-h1">
        <span class="h-mask"><span class="h-line" data-hero-reveal style="--hero-delay:180ms">{heading[0]}</span></span>
        <span class="h-mask"><span class="h-line" data-hero-reveal style="--hero-delay:270ms"><em>{heading[1]}</em></span></span>
      </h1>
      <div class="hero-row">
        <p class="hero-sub" data-hero-reveal style="--hero-delay:440ms">{text}</p>
        {#if detail}<p class="hero-sub" data-hero-reveal style="--hero-delay:480ms">{detail}</p>{/if}
      </div>
      <div class="cta-row" data-hero-reveal style="--hero-delay:520ms">
        {#each links as link, i (link.to)}<a class="btn {i === 0 ? 'btn-solid' : 'btn-ghost'}" href={link.to}>{link.label}</a>{/each}
      </div>
    </div>
  </section>
</div>
