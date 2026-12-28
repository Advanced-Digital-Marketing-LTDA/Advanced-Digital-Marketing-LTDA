<script lang="ts">
  import Kanji from '$lib/components/chrome/Kanji.svelte'
  import MotionHeading from '$lib/components/chrome/MotionHeading.svelte'
  import { CASE_STUDIES, CASE_STUDIES_NAV_ITEM } from '$lib/case-studies'
</script>

<svelte:head>
  <title>Case studies | Advanced Digital Marketing LTDA</title>
  <meta name="description" content="Client results in AI answers, Google Maps and Google search, with the dates and counts behind each figure." />
</svelte:head>

<section class="editorial-subhero">
  <Kanji char="実" class="subhero-kanji" />
  <div class="subhero-grid">
    <div class="subhero-copy">
      <p class="section-label motion-rise"><span class="font-jp">{CASE_STUDIES_NAV_ITEM.jp}</span> Client results</p>
      <h1 class="motion-subhero-heading"><span>Case</span><span>studies</span></h1>
      <p class="motion-rise">Client results in AI answers, Google Maps and Google search, with the dates and counts behind each figure.</p>
    </div>
  </div>
</section>

{#each CASE_STUDIES as study (study.path)}
  <section class="editorial-section editorial-section--paper">
    <div class="section-inner about-story__grid">
      <div><p class="section-label motion-rise"><span class="font-jp">地所</span> Real estate</p><MotionHeading class="section-heading" text={study.client} /></div>
      <div class="about-story__copy motion-rise">
        <p>{study.summary}</p>
        <a class="button button--solid" href={study.path}>Read the case study</a>
      </div>
    </div>
  </section>
{/each}
