<script lang="ts">
  /** Switch between the 1-year term, with what it saves, and month to month. */
  import { PLAN_TERMS, planTermName, type PlanTerm } from '$lib/plans'
  import type { Locale } from '$lib/locale'
  import { L, resolveCopy } from '$lib/localized-copy'

  let {
    locale,
    discountPercent,
    disabled,
    term = $bindable(),
  }: { locale: Locale; discountPercent: number; disabled: boolean; term: PlanTerm } = $props()

  let label = $derived(resolveCopy<string>(L('Term', 'Prazo'), locale))
</script>

<div class="flip-group">
  <span class="flip-label">{label}</span>
  <div class="flip" role="group" aria-label={label}>
    {#each PLAN_TERMS as t (t)}
      <button type="button" aria-pressed={term === t} onclick={() => (term = t)} {disabled}>{planTermName(locale, t)}{#if t === 'annual'}<span class="plan-off">-{discountPercent}%</span>{/if}</button>
    {/each}
  </div>
</div>
