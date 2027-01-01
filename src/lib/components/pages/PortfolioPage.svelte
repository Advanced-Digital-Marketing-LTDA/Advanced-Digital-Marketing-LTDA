<script lang="ts">
  import Kanji from '$lib/components/chrome/Kanji.svelte'
  import LocalizedHead from '$lib/components/chrome/LocalizedHead.svelte'
  import MotionHeading from '$lib/components/chrome/MotionHeading.svelte'
  import type { Locale } from '$lib/locale'
  import { portfolioNavItem } from '$lib/portfolio-routes'
  import type { PortfolioIndexPage } from '$lib/server/portfolio'
  import PortfolioClosing from './PortfolioClosing.svelte'

  let { locale, content }: { locale: Locale; content: PortfolioIndexPage } = $props()

  let nav = $derived(portfolioNavItem(locale))
</script>

<LocalizedHead {locale} portfolio={content} />

<section class="editorial-subhero">
  <Kanji char="作" class="subhero-kanji" />
  <div class="subhero-grid">
    <div class="subhero-copy">
      <p class="section-label motion-rise"><span class="font-jp">{nav.jp}</span> {nav.label}</p>
      <h1 class="motion-subhero-heading">{#each content.heading as line (line)}<span>{line}{' '}</span>{/each}</h1>
      <p class="motion-rise">{content.summary}</p>
      <div class="button-row motion-rise">
        {#each content.buttons as button, index (button.href)}<a class={`button button--${index === 0 ? 'solid' : 'ghost'}`} href={button.href}>{button.label}</a>{/each}
      </div>
    </div>
  </div>
</section>

{#snippet projects(id: string, group: PortfolioIndexPage['websites'])}
  <div class="section-inner" {id}>
    <MotionHeading class="section-heading" text={group.heading} />
    <div class="projects">
      {#each group.items as project (project.href)}
        <article class="motion-rise">
          <h3>{project.name}</h3>
          {#each project.copy as paragraph (paragraph)}<p>{paragraph}</p>{/each}
          <a href={project.href}>{project.link}</a>
          {#if project.cover}<img {...project.cover} sizes="(max-width: 700px) 86vw, 40vw" loading="lazy" decoding="async" />{/if}
        </article>
      {/each}
    </div>
  </div>
{/snippet}

<section class="editorial-section editorial-section--paper">{@render projects('websites', content.websites)}</section>

<section class="editorial-section">
  <Kanji char="構築" class="section-kanji section-kanji--right" />
  {@render projects('apps', content.apps)}
</section>

<section class="editorial-section editorial-section--paper">
  <div class="section-inner">
    <MotionHeading class="section-heading" text={content.inDevelopment.heading} />
    <div class="capability-list">
      {#each content.inDevelopment.parts as app (app.heading)}<section class="motion-rise"><h3>{app.heading}</h3>{#each app.copy as paragraph (paragraph)}<p>{paragraph}</p>{/each}</section>{/each}
    </div>
  </div>
</section>

<section class="editorial-section">
  <div class="section-inner about-story__grid">
    <div><MotionHeading class="section-heading" text={content.questions.heading} /></div>
    <div class="questions motion-rise">
      {#each content.questions.parts as question (question.heading)}<h3>{question.heading}</h3>{#each question.copy as paragraph (paragraph)}<p>{paragraph}</p>{/each}{/each}
    </div>
  </div>
</section>

<PortfolioClosing {locale} closing={content.closing} />

<style>
  .button-row { margin-top: 2.5rem; }
  [id] { scroll-margin-top: 6rem; }
  .projects { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5rem 3rem; margin-top: 4.5rem; }
  article { position: relative; display: flex; flex-direction: column; align-items: flex-start; border-top: 1px solid var(--verm); padding-top: 1.4rem; }
  article h3 { margin: 0; font-family: 'ADM Display', sans-serif; font-size: clamp(1.3rem, 2vw, 1.7rem); font-weight: 400; line-height: 1.08; text-transform: uppercase; }
  article p { max-width: 52ch; margin: 1rem 0; }
  article a { margin-bottom: 2rem; text-decoration: underline; text-underline-offset: 0.2em; }
  article a::after { position: absolute; inset: 0; content: ''; }
  article img { width: 100%; height: auto; margin-top: auto; border: 1px solid color-mix(in srgb, currentcolor 20%, transparent); }
  .capability-list p { margin: 1.2rem 0 0; }
  .questions { grid-column: 7 / 13; }
  .questions h3 { margin: 0 0 0.6rem; font-size: 1.1rem; font-variation-settings: 'wght' 650; }
  .questions p { max-width: 58ch; margin: 0 0 2.5rem; color: var(--paper-muted); }

  @media (max-width: 700px) {
    .section-inner :global(.section-heading) { font-size: clamp(1.6rem, 8vw, 3.4rem); }
    .projects { grid-template-columns: minmax(0, 1fr); gap: 3.5rem; margin-top: 3rem; }
    .questions { margin-top: 2.5rem; }
  }
</style>
