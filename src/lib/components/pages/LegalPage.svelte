<script lang="ts">
  import { legalCopy } from '$lib/legal-copy'
  import type { LegalPageId } from '$lib/legal-routes'
  import type { Locale } from '$lib/locale'

  let { locale, page }: { locale: Locale; page: LegalPageId } = $props()

  let content = $derived(legalCopy(page, locale))
</script>

<section class="editorial-subhero">
  <div class="subhero-grid">
    <div class="subhero-copy">
      <p class="section-label">{content.label}</p>
      <h1 class="motion-subhero-heading legal-heading"><span>{content.title}</span></h1>
      <p>{content.updated}</p>
    </div>
  </div>
</section>

<section class="editorial-section editorial-section--paper">
  <div class="section-inner legal-document">
    <p class="legal-document__intro">{content.intro}</p>
    {#each content.sections as section (section.heading)}
      <section>
        <h2>{section.heading}</h2>
        {#each section.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
      </section>
    {/each}
  </div>
</section>
