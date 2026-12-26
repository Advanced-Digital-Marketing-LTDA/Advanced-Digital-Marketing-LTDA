<script lang="ts">
  /** Shell of the monthly package section: the builder on Pricing, and the link to it on the service pages. */
  import type { Snippet } from 'svelte'
  import type { Locale } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'

  let { locale, lead, children }: { locale: Locale; lead: string; children: Snippet } = $props()

  type PanelCopy = Record<'kicker' | 'heading', string>
  const copy: CopySource<PanelCopy> = {
    kicker: L('Subscribe', 'Assine'),
    heading: L('Build your monthly package.', 'Monte seu pacote mensal.'),
  }
  let text = $derived(resolveCopy<PanelCopy>(copy, locale))
</script>

<section class="paper-sec subscribe-panel" id="subscribe">
  <div class="kanji ink-stroke" style="left:-6vw;bottom:-10%" aria-hidden="true">契約</div>
  <div class="sec-inner">
    <span class="sec-jp rise">{text.kicker}<span class="font-jp">契約</span></span>
    <h2 class="shear">{text.heading}</h2>
    <p class="sec-lead rise">{lead}</p>
    {@render children()}
  </div>
</section>
