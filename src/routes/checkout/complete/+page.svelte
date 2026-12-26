<script lang="ts">
  import type { PageProps } from './$types'
  import CheckoutResultPage from '$lib/components/pages/CheckoutResultPage.svelte'

  let { data }: PageProps = $props()
</script>

<svelte:head><title>Payment result | Advanced Digital Marketing LTDA</title><meta name="robots" content="noindex" /></svelte:head>

<CheckoutResultPage {data} locale="en-US" />
