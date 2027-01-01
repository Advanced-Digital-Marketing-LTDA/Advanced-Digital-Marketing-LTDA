<script lang="ts">
  import LocalizedHead from '$lib/components/chrome/LocalizedHead.svelte'
  import type { Locale } from '$lib/locale'
  import { serviceSchema, serviceSchemaJson } from '$lib/service-schema'
  import type { TechnicalSeoContent } from '$lib/technical-seo'
  import TechnicalSeoPage from './TechnicalSeoPage.svelte'

  let { content, locale }: { content: TechnicalSeoContent; locale: Locale } = $props()
  const service = 'core-web-vitals'
  let structuredData = $derived(serviceSchemaJson(serviceSchema(locale, service)))
</script>

<svelte:head>
  {@html `<script type="application/ld+json">${structuredData}</script>`}
</svelte:head>

<LocalizedHead {locale} {service} />
<TechnicalSeoPage {locale} {service} {content} />
