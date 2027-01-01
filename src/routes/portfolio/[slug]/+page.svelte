<script lang="ts">
  import PortfolioProjectPage from '$lib/components/pages/PortfolioProjectPage.svelte'

  let { data } = $props()
</script>

<PortfolioProjectPage locale="en-US" content={data.content} />
