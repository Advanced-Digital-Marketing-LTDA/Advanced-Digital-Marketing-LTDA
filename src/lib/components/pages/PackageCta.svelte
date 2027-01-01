<script lang="ts">
  /** Opens the package builder on Pricing with the page's own service ticked, or none. */
  import { ADS_FEE, CORE_WEB_VITALS_PRICING, SEO_TERM_PRICING, formatPrice } from '$lib/catalog'
  import { LOCALE_ROUTES, type Locale } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import type { PlanTerm } from '$lib/plans'
  import { PACKAGE_PRESELECT, pricingHref, type PackagePageId } from '$lib/services'
  import PackagePanel from './PackagePanel.svelte'

  let { locale, service }: { locale: Locale; service?: PackagePageId } = $props()

  const termPrice = (on: Locale, term: PlanTerm = 'annual'): string => formatPrice(on, SEO_TERM_PRICING.monthly[on][term])

  const oncePrice = (on: Locale): string => formatPrice(on, CORE_WEB_VITALS_PRICING.price[on])

  type CtaCopy = { button: string; coreWebVitals: Record<'lead' | 'button', string>; leads: Record<PackagePageId | 'services', string> }
  const copy: CopySource<CtaCopy> = {
    button: L('Build my package', 'Montar meu pacote'),
    coreWebVitals: {
      lead: L(
        `Core Web Vitals optimization costs ${oncePrice('en-US')}, charged once. Buy it on its own or add it to your monthly package.`,
        `A otimização de Core Web Vitals custa ${oncePrice('pt-BR')}, cobrados uma única vez. Compre só ela ou some ao seu pacote mensal.`,
      ),
      button: L('Buy Core Web Vitals', 'Comprar Core Web Vitals'),
    },
    leads: {
      'technical-seo': L(
        `Technical SEO starts at ${termPrice('en-US')} a month, with technical fixes and four articles included. Add backlinks, GEO or ads and see the total before you pay.`,
        `SEO técnico a partir de ${termPrice('pt-BR')} por mês, com correções técnicas e quatro artigos incluídos. Some backlinks, GEO ou anúncios e veja o total antes de pagar.`,
      ),
      geo: L(
        `GEO starts at ${termPrice('en-US')} a month. Add technical SEO, backlinks or ads and see the total before you pay.`,
        `GEO a partir de ${termPrice('pt-BR')} por mês. Some SEO técnico, backlinks ou anúncios e veja o total antes de pagar.`,
      ),
      'paid-search': L(
        `Google Ads management costs ${ADS_FEE['en-US'].rate} of your ad spend, with a ${ADS_FEE['en-US'].minimum} monthly minimum. Add SEO, GEO or Meta Ads and see the total before you pay.`,
        `A gestão de Google Ads custa ${ADS_FEE['pt-BR'].rate} do seu investimento em anúncios, com mínimo de ${ADS_FEE['pt-BR'].minimum} por mês. Some SEO, GEO ou Meta Ads e veja o total antes de pagar.`,
      ),
      'meta-ads': L(
        `Meta Ads management costs ${ADS_FEE['en-US'].rate} of your ad spend, with a ${ADS_FEE['en-US'].minimum} monthly minimum. Add SEO, GEO or Google Ads and see the total before you pay.`,
        `A gestão de Meta Ads custa ${ADS_FEE['pt-BR'].rate} do seu investimento em anúncios, com mínimo de ${ADS_FEE['pt-BR'].minimum} por mês. Some SEO, GEO ou Google Ads e veja o total antes de pagar.`,
      ),
      'social-media-management': L(
        `Social media management costs ${termPrice('en-US')} a month on a 1-year contract, or ${termPrice('en-US', 'monthly')} month to month. Add SEO, GEO or ads and see the total before you pay.`,
        `A gestão de redes sociais custa ${termPrice('pt-BR')} por mês no contrato de 1 ano ou ${termPrice('pt-BR', 'monthly')} mês a mês. Some SEO, GEO ou anúncios e veja o total antes de pagar.`,
      ),
      'crm-management': L(
        `CRM management costs ${termPrice('en-US')} a month on a 1-year contract, or ${termPrice('en-US', 'monthly')} month to month. Add SEO, GEO or ads and see the total before you pay.`,
        `A gestão de CRM custa ${termPrice('pt-BR')} por mês no contrato de 1 ano ou ${termPrice('pt-BR', 'monthly')} mês a mês. Some SEO, GEO ou anúncios e veja o total antes de pagar.`,
      ),
      services: L(
        'Choose from SEO, GEO, conversion tracking, ads management, social media management and CRM management, and see the total before you pay.',
        'Escolha entre SEO, GEO, rastreamento de conversões, gestão de anúncios, gestão de redes sociais e gestão de CRM, e veja o total antes de pagar.',
      ),
    },
  }
  let text = $derived(resolveCopy<CtaCopy>(copy, locale))
  let href = $derived(pricingHref(LOCALE_ROUTES.pricing[locale], service && PACKAGE_PRESELECT[service]))
</script>

<PackagePanel {locale} lead={text.leads[service ?? 'services']}>
  <a class="btn btn-solid" {href}>{text.button}</a>
  {#if service === 'technical-seo'}
    <p class="sec-lead once-lead">{text.coreWebVitals.lead}</p>
    <a class="btn btn-ghost-ink" href={pricingHref(LOCALE_ROUTES.pricing[locale], 'core-web-vitals')}>{text.coreWebVitals.button}</a>
  {/if}
</PackagePanel>

<style>
  .once-lead { margin-top: 40px; }
</style>
