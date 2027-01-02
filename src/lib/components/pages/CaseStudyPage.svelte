<script lang="ts">
  import Kanji from '$lib/components/chrome/Kanji.svelte'
  import MotionHeading from '$lib/components/chrome/MotionHeading.svelte'
  import { CASE_STUDIES_NAV_ITEM, caseStudyTitle, type CaseStudy } from '$lib/case-studies'
  import { JP } from '$lib/constants'
  import { CHROME_COPY, LOCALE_ROUTES } from '$lib/locale'
  import { SERVICE_ROUTES } from '$lib/services'

  let { study }: { study: CaseStudy } = $props()
</script>

<svelte:head>
  <title>{caseStudyTitle(study)}</title>
  <meta name="description" content={study.metaDescription} />
</svelte:head>

<section class="editorial-subhero">
  <Kanji char="実" class="subhero-kanji" />
  <div class="subhero-grid">
    <div class="subhero-copy">
      <p class="section-label motion-rise"><span class="font-jp">{CASE_STUDIES_NAV_ITEM.jp}</span> <a href={CASE_STUDIES_NAV_ITEM.to}>{CASE_STUDIES_NAV_ITEM.label}</a></p>
      <h1 class="motion-subhero-heading">{#each study.titleLines as line (line)}<span>{line}{' '}</span>{/each}</h1>
      <p class="motion-rise">{study.summary}</p>
      <a class="subhero-copy__mail client-site motion-rise" href={study.clientSite.href} target="_blank" rel="noopener">{study.clientSite.label}</a>
    </div>
  </div>
</section>

<section class="facts-strip" aria-label={`Results on ${study.factsDate}`}>
  {#each study.facts as [label, value] (label)}<div class="motion-rise"><span>{label}</span><b>{value}</b></div>{/each}
</section>

<section class="editorial-section">
  <div class="section-inner about-story__grid">
    <div><MotionHeading class="section-heading" text="What we did" /></div>
    <div class="work motion-rise">
      {#each study.work as [area, copy] (area)}<p><b>{area}.</b> {copy}</p>{/each}
    </div>
  </div>
</section>

{#each study.results as result, index (result.label)}
  <section class="editorial-section" class:editorial-section--paper={index % 2 === 0}>
    <div class="section-inner about-story__grid">
      <div><p class="section-label motion-rise"><span class="font-jp">{result.jp}</span> {result.label}</p><MotionHeading class="section-heading" text={result.heading} /></div>
      <div class="result motion-rise">
        {#each result.copy as paragraph (paragraph)}<p>{paragraph}</p>{/each}
        <table>
          <thead><tr>{#each result.table.columns as column (column)}<th scope="col">{column}</th>{/each}</tr></thead>
          <tbody>
            {#each result.table.rows as [name, ...values] (name)}
              <tr><th scope="row">{name}</th>{#each values as value, i (i)}<td>{value}</td>{/each}</tr>
            {/each}
          </tbody>
        </table>
        {#if result.service}<a class="service-link" href={SERVICE_ROUTES[result.service.id]['en-US']}>{result.service.label}</a>{/if}
      </div>
    </div>
  </section>
{/each}

<section class="editorial-section contact-section contact-section--compact">
  <Kanji char={JP.seal} onRed class="section-kanji section-kanji--right" />
  <div class="section-inner">
    <MotionHeading class="section-heading" text="Get found where your buyers ask." />
    <a class="hanko-cta" href={LOCALE_ROUTES.contact['en-US']}><span class="hanko-cta__seal font-jp-serif">{JP.seal}</span><span>{CHROME_COPY['en-US'].bookCall} <span aria-hidden="true">→</span></span></a>
  </div>
</section>

<style>
  .result, .work { grid-column: 7 / 13; }
  .result p, .work p { max-width: 58ch; margin: 0 0 1.5rem; }
  .result table { width: 100%; margin-top: 2.5rem; border-collapse: collapse; font-size: 1rem; line-height: 1.4; }
  .result th, .result td { padding: 0.9rem 1rem 0.9rem 0; border-bottom: 1px solid color-mix(in srgb, currentcolor 25%, transparent); font-weight: 400; text-align: left; vertical-align: top; }
  .result thead th { border-bottom-color: var(--verm); font-size: 1rem; }
  .result td { font-variation-settings: 'wght' 650; }
  .result tr > :last-child { padding-right: 0; }
  .service-link { display: inline-block; margin-top: 2rem; }
  .service-link, .client-site { text-decoration: underline; text-underline-offset: 0.2em; }

  @media (max-width: 700px) {
    .result, .work { margin-top: 2.5rem; }
    .result thead th { white-space: nowrap; }
  }

  @media (max-width: 360px) {
    .result th, .result td { padding-right: 0.5rem; }
    .result thead th { white-space: normal; }
  }
</style>
