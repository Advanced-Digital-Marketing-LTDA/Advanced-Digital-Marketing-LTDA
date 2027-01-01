<script lang="ts">
  /** Short Core Web Vitals section of the SEO service pages, with a link to its own page. */
  import { CORE_WEB_VITALS_PRICING, formatPrice } from '$lib/catalog'
  import type { Locale } from '$lib/locale'
  import { C, L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import { SERVICE_ROUTES } from '$lib/services'
  import SectionHeading from './SectionHeading.svelte'

  let { locale }: { locale: Locale } = $props()

  const price = (on: Locale): string => formatPrice(on, CORE_WEB_VITALS_PRICING.price[on])

  type CalloutCopy = Record<'label' | 'heading' | 'text' | 'link', string>
  const copy: CopySource<CalloutCopy> = {
    label: C('Core Web Vitals'),
    heading: L('Near-perfect Core Web Vitals.', 'Core Web Vitals quase perfeitos.'),
    text: L(
      `Andrew tests your pages on phone and desktop, fixes loading, response and layout shifts in your code, and tests them again. ${price('en-US')}, one time.`,
      `Andrew testa suas páginas no celular e no computador, corrige carregamento, resposta e estabilidade visual no código e testa de novo. ${price('pt-BR')}, em pagamento único.`,
    ),
    link: L('See Core Web Vitals optimization', 'Ver a otimização de Core Web Vitals'),
  }
  let text = $derived(resolveCopy<CalloutCopy>(copy, locale))
</script>

<section class="paper-sec" id="core-web-vitals" aria-labelledby="core-web-vitals-title">
  <div class="sec-inner">
    <SectionHeading id="core-web-vitals-title" label={text.label} jp="計測" text={text.heading} />
    <p class="sec-lead">{text.text}</p>
    <a class="vitals-link" href={SERVICE_ROUTES['core-web-vitals'][locale]}>{text.link}</a>
  </div>
</section>

<style>
  .vitals-link { display: inline-flex; align-items: center; min-height: 44px; margin-top: 12px; text-decoration: underline; text-underline-offset: 0.2em; }
</style>
