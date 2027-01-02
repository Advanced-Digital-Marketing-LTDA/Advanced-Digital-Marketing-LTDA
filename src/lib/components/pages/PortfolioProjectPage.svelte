<script lang="ts">
  import Kanji from '$lib/components/chrome/Kanji.svelte'
  import LocalizedHead from '$lib/components/chrome/LocalizedHead.svelte'
  import MotionHeading from '$lib/components/chrome/MotionHeading.svelte'
  import type { Locale } from '$lib/locale'
  import { L, resolveCopy } from '$lib/localized-copy'
  import { portfolioNavItem } from '$lib/portfolio-routes'
  import type { PortfolioProjectPage } from '$lib/server/portfolio'
  import PortfolioClosing from './PortfolioClosing.svelte'

  let { locale, content }: { locale: Locale; content: PortfolioProjectPage } = $props()

  const atAGlance = L('At a glance', 'Em resumo')

  let nav = $derived(portfolioNavItem(locale))
  // The pictures share one row at equal heights, so each one's width follows its proportions.
  let shapes = $derived(content.pictures.map(({ width, height }) => width / height))
  let rowShape = $derived(shapes.reduce((sum, shape) => sum + shape, 0))
</script>

<LocalizedHead {locale} portfolio={content} />

<section class="editorial-subhero">
  <Kanji char="作" class="subhero-kanji" />
  <div class="subhero-grid">
    <div class="subhero-copy">
      <p class="section-label motion-rise"><span class="font-jp">{nav.jp}</span> <a href={nav.to}>{nav.label}</a></p>
      <h1 class="motion-subhero-heading">{#each content.heading as line (line)}<span>{line}{' '}</span>{/each}</h1>
      <p class="motion-rise">{content.summary}</p>
      {#each content.visit as visit (visit.href)}<a class="button button--solid motion-rise" href={visit.href} target="_blank" rel="noopener">{visit.label}</a>{/each}
    </div>
  </div>
</section>

<section class="facts-strip">
  <h2 class="section-label">{resolveCopy<string>(atAGlance, locale)}</h2>
  {#each content.glance as fact (fact.lead)}<div class="motion-rise"><span>{fact.lead}</span><b>{fact.text}</b></div>{/each}
</section>

{#if content.pictures.length > 0}
  <section class="editorial-section editorial-section--paper">
    <div class="pictures">
      {#each content.pictures as shot, index (shot.src)}
        <img {...shot} class:phone={shapes[index] < 1} style:--shape={shapes[index]} sizes={`(max-width: 700px) ${shapes[index] < 1 ? 60 : 86}vw, ${Math.ceil((shapes[index] / rowShape) * 86)}vw`} loading="lazy" decoding="async" />
      {/each}
    </div>
  </section>
{/if}

{#each content.sections as section, index (section.heading)}
  <section class="editorial-section" class:editorial-section--paper={index % 2 === 1}>
    <div class="section-inner about-story__grid">
      <div><MotionHeading class="section-heading" text={section.heading} /></div>
      <div class="story motion-rise">
        {#each section.copy as paragraph (paragraph)}<p>{paragraph}</p>{/each}
        {#if section.points.length > 0}<ul>{#each section.points as point (point.lead)}<li><b>{point.lead}</b> {point.text}</li>{/each}</ul>{/if}
        {#each section.links as link (link.href)}<a href={link.href}>{link.label}</a>{/each}
      </div>
    </div>
  </section>
{/each}

<PortfolioClosing {locale} closing={content.closing} />

<style>
  .motion-subhero-heading { font-size: clamp(2.2rem, 4.9vw, 5rem); }
  .subhero-copy { grid-column: 1 / 10; }
  .subhero-copy .button { max-width: 100%; margin-top: 2.5rem; overflow-wrap: anywhere; }
  .facts-strip { grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .facts-strip h2 { grid-column: 1 / -1; margin: 0; color: var(--verm-on-ink); }
  .pictures { display: flex; gap: 1.5rem; align-items: flex-start; }
  .pictures img { flex: var(--shape) 1 0; min-width: 0; height: auto; border: 1px solid var(--ink-faint); }
  .editorial-section { padding-block: clamp(80px, 8vw, 112px); }
  .section-inner :global(.section-heading) { font-size: clamp(2rem, 4vw, 3.4rem); }
  .story { grid-column: 7 / 13; }
  .story p, .story li { max-width: 60ch; }
  .story p { margin: 0 0 1.5rem; }
  .story ul { margin: 0; padding: 0; list-style: none; }
  .story li { padding: 1rem 0; border-top: 1px solid color-mix(in srgb, currentcolor 22%, transparent); }
  .story b { font-variation-settings: 'wght' 650; }
  .story a { text-decoration: underline; text-underline-offset: 0.2em; }

  @media (max-width: 700px) {
    .facts-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pictures { flex-direction: column; }
    .pictures img { flex: none; width: 100%; }
    .pictures .phone { width: 70%; align-self: center; }
    .story { margin-top: 1.5rem; }
  }
</style>
