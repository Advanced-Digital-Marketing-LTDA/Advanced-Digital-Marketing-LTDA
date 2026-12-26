<script lang="ts">
  import type { PageProps } from './$types'
  import CheckoutResultPage from '$lib/components/pages/CheckoutResultPage.svelte'

  let { data }: PageProps = $props()
</script>

<svelte:head>
  <title>
    {data.state === 'confirmed' ? 'Pagamento concluído' : 'Pagamento'} | Advanced Digital Marketing LTDA
  </title>
  <meta
    name="description"
    content="Acompanhe o status do seu pagamento após o checkout com o Stripe."
  />
  <meta name="robots" content="noindex" />
</svelte:head>

<CheckoutResultPage {data} locale="pt-BR" />
