<script lang="ts">
  /** Closing section of the portfolio pages: the inquiry button and one next page. */
  import Kanji from '$lib/components/chrome/Kanji.svelte'
  import MotionHeading from '$lib/components/chrome/MotionHeading.svelte'
  import { JP } from '$lib/constants'
  import { CHROME_COPY, LOCALE_ROUTES, type Locale } from '$lib/locale'

  let { locale, closing }: { locale: Locale; closing: { heading: string; copy: string[]; next: { href: string; label: string } } } = $props()
</script>

<section class="editorial-section contact-section contact-section--compact">
  <Kanji char={JP.seal} onRed class="section-kanji section-kanji--right" />
  <div class="section-inner">
    <MotionHeading class="section-heading" text={closing.heading} />
    {#each closing.copy as paragraph (paragraph)}<p class="contact-section__sub">{paragraph}</p>{/each}
    <a class="hanko-cta" href={LOCALE_ROUTES.contact[locale]}><span class="hanko-cta__seal font-jp-serif">{JP.seal}</span><span>{CHROME_COPY[locale].bookCall} <span aria-hidden="true">→</span></span></a>
    <p class="next"><a href={closing.next.href}>{closing.next.label} <span aria-hidden="true">→</span></a></p>
  </div>
</section>

<style>
  section a:focus-visible { outline-color: var(--ink); }
  .next { margin: 1rem 0 0; }
  .next a { display: inline-flex; gap: 0.4em; align-items: center; min-height: 44px; text-decoration: underline; text-underline-offset: 0.2em; }
</style>
