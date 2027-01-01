<script lang="ts">
  import type { PageProps } from './$types'
  import CoreWebVitalsPage from '$lib/components/pages/CoreWebVitalsPage.svelte'

  let { data }: PageProps = $props()
</script>

<CoreWebVitalsPage locale="pt-BR" content={data.content} />
