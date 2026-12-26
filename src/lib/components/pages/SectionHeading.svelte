<script lang="ts">
  /** Section label (page language and Japanese) with the animated heading under it. */
  import { words } from '$lib/text'

  let { id, label, jp, text }: { id: string; label: string; jp: string; text: string } = $props()

  let parts = $derived(words(text))
</script>

<span class="sec-jp rise" style="color:var(--index-verm-deep)">{label}<span class="font-jp">{jp}</span></span>
<h2 class="shear" {id}>{#each parts as word, i}<span class="w">{word}{i < parts.length - 1 ? ' ' : ''}</span>{/each}</h2>
