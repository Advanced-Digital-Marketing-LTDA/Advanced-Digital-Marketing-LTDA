<script lang="ts">
  import PortfolioPage from '$lib/components/pages/PortfolioPage.svelte'

  let { data } = $props()
</script>

<PortfolioPage locale="pt-BR" content={data.content} />
