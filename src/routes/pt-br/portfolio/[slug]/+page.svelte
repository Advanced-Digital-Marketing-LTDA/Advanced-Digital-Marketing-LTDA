<script lang="ts">
  import PortfolioProjectPage from '$lib/components/pages/PortfolioProjectPage.svelte'

  let { data } = $props()
</script>

<PortfolioProjectPage locale="pt-BR" content={data.content} />
