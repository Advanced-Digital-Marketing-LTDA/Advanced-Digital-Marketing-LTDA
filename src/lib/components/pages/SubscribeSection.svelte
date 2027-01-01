<script lang="ts">
  /**
   * Mix-and-match package configurator (spec §3): monthly services, plus the
   * ones charged once.
   *
   * Both locales run the same checkout flow — select services, pick the term,
   * enter ad spend, and redirect to Stripe Checkout, billed in the page's
   * currency (activated by STRIPE_SECRET_KEY; see docs/stripe-checkout.md).
   *
   * The total shown here is a client-side mirror for display only. The server
   * independently recalculates every price; a manipulated browser total can
   * never change what Stripe bills.
   */
  import { untrack } from 'svelte'
  import { page } from '$app/state'
  import {
    ADS_FEE,
    CATALOG_SERVICE_IDS,
    SERVICES,
    firstPaymentPrice,
    formatPrice,
    termDiscountPercent,
    type CatalogServiceId,
  } from '$lib/catalog'
  import { parseBRLInput } from '$lib/brl'
  import { parseUSDInput } from '$lib/usd'
  import { checkoutServerError, createIdempotencyKeys, fetchCheckoutUrl } from '$lib/client/checkout'
  import { packageTermNotice, planTermName, type PlanTerm } from '$lib/plans'
  import PackagePanel from './PackagePanel.svelte'
  import TermSwitch from './TermSwitch.svelte'
  import type { Locale } from '$lib/locale'

  let {
    locale,
    preselect = [],
  }: { locale: Locale; preselect?: CatalogServiceId[] } = $props()

  const offers = CATALOG_SERVICE_IDS.flatMap((id) => {
    const { active, name, description, pricing } = SERVICES[id]
    return active && pricing.kind !== 'quote' ? [{ id, name, description, pricing }] : []
  })
  type Offer = (typeof offers)[number]
  const adsIds = offers.filter((offer) => offer.pricing.kind === 'ads-spend').map((offer) => offer.id)

  // Seed the selection from the preselect prop. Toggling after mount is fully
  // user-controlled.
  let selected = $state<Set<CatalogServiceId>>(initialSelectionFor())
  let spends = $state<Partial<Record<CatalogServiceId, string>>>({})
  /** Ads services whose spend field was left with an amount we cannot read. */
  let spendErrors = $state<Set<CatalogServiceId>>(new Set())
  let term = $state<PlanTerm>('annual')
  let submitting = $state(false)
  let errorMessage = $state<string | undefined>(undefined)
  let idempotencyKeyFor = createIdempotencyKeys()

  const copy = {
    'en-US': {
      lead: 'Tick the services you want and watch the total change. SEO, GEO, conversion tracking, social media management and CRM management cost less on a 1-year contract.',
      adSpendLabel: 'Monthly ad spend (US$)',
      adSpendHint: `${ADS_FEE['en-US'].rate} of spend, ${ADS_FEE['en-US'].minimum} minimum`,
      perMonth: '/mo',
      total: 'Monthly total',
      oneTime: 'One time',
      firstPayment: 'First payment',
      cta: 'Subscribe with Stripe',
      payOnce: 'Pay with Stripe',
      submitting: 'Redirecting to Stripe...',
      secureNote: 'You will continue in Stripe\u2019s secure environment to complete the payment.',
      selectOne: 'Select at least one service.',
      invalidSpend: 'Enter an amount in dollars, like 5000 or 5,000.',
    },
    'pt-BR': {
      lead: 'Marque os serviços que você quer e veja o total mudar. SEO, GEO, rastreamento de conversões, gestão de redes sociais e gestão de CRM custam menos no contrato de 1 ano.',
      adSpendLabel: 'Investimento mensal em anúncios (R$)',
      adSpendHint: `${ADS_FEE['pt-BR'].rate} do investimento, mínimo de ${ADS_FEE['pt-BR'].minimum}`,
      perMonth: '/mês',
      total: 'Total mensal',
      oneTime: 'Pagamento único',
      firstPayment: 'Primeiro pagamento',
      cta: 'Assinar com Stripe',
      payOnce: 'Pagar com Stripe',
      submitting: 'Redirecionando para o Stripe...',
      secureNote: 'Você conclui o pagamento no ambiente seguro do Stripe.',
      selectOne: 'Selecione ao menos um serviço.',
      invalidSpend: 'Informe um valor em reais, como 5000 ou 5.000.',
    },
  } as const

  let text = $derived(copy[locale])

  /** The checkbox state the preselect prop asks for. */
  function initialSelectionFor(): Set<CatalogServiceId> {
    return new Set(preselect.filter((id) => offers.some((offer) => offer.id === id)))
  }

  // Reseed when the address ticks another service: in-app navigation within the
  // Pricing page reuses this component, so the $state initializer does not run
  // again (e.g. ?preselect=paid-search → ?preselect=meta-ads).
  $effect(() => {
    const next = initialSelectionFor()
    untrack(() => {
      if (next.size !== selected.size || [...next].some((id) => !selected.has(id))) {
        selected = next
        // Drop the ad-spend inputs of the previous selection — they describe
        // a package the visitor no longer has selected, and reusing them would
        // quote a stale amount. A fresh package also needs a fresh idempotency
        // key.
        spends = {}
        spendErrors = new Set()
        errorMessage = undefined
        idempotencyKeyFor = createIdempotencyKeys()
      }
    })
  })

  /** Monthly ad spend typed for a service: 0 when blank (the minimum fee
   *  applies), undefined when it cannot be read as an amount. */
  function spendOf(id: CatalogServiceId): number | undefined {
    const value = spends[id]?.trim()
    if (!value) return 0
    return locale === 'pt-BR' ? parseBRLInput(value) : parseUSDInput(value)
  }

  /** Price of one service, a month or once, or undefined while its ad spend is unreadable. */
  function priceOf({ id, pricing }: Offer): number | undefined {
    const spend = spendOf(id)
    return spend === undefined ? undefined : firstPaymentPrice(pricing, locale, term, spend)
  }

  const display = (amount: number | undefined): string => (amount === undefined ? '…' : formatPrice(locale, amount))

  const isOneTime = ({ pricing }: Offer): boolean => pricing.kind === 'one-time'

  /** Sum of the prices, or undefined while one of them is unreadable. */
  function totalOf(chosen: Offer[]): number | undefined {
    return chosen.map(priceOf).reduce<number | undefined>((sum, price) => (sum === undefined || price === undefined ? undefined : sum + price), 0)
  }

  // Client-side display totals in the checkout currency. The server
  // independently reprices everything; this is display only.
  let chosen = $derived(offers.filter((offer) => selected.has(offer.id)))
  let oneTime = $derived(chosen.filter(isOneTime))
  let monthly = $derived(chosen.filter((offer) => !isOneTime(offer)))
  let onlyOneTime = $derived(oneTime.length > 0 && monthly.length === 0)

  /** Names of the selected services sold on the 1-year contract. */
  let contractNames = $derived(
    term === 'annual'
      ? offers.filter((offer) => offer.pricing.kind === 'term' && selected.has(offer.id)).map((offer) => offer.name[locale])
      : [],
  )

  /** Flags a spend field that holds an unreadable amount; returns whether it is readable. */
  function checkSpend(id: CatalogServiceId): boolean {
    const readable = spendOf(id) !== undefined
    const next = new Set(spendErrors)
    if (readable) next.delete(id)
    else next.add(id)
    spendErrors = next
    return readable
  }

  function typeSpend(id: CatalogServiceId, value: string) {
    spends[id] = value
    if (spendErrors.has(id)) checkSpend(id)
  }

  function toggle(id: CatalogServiceId) {
    const next = new Set(selected)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    selected = next
  }

  let genericError = $derived(
    locale === 'pt-BR'
      ? 'Não foi possível iniciar o pagamento pelo Stripe. Tente novamente.'
      : 'Could not start the Stripe payment. Please try again.',
  )

  function errorMessageFor(code: string | undefined): string {
    switch (code) {
      case 'invalid_ad_spend':
        return text.invalidSpend
      case 'invalid_service':
      case 'service_unavailable':
      case 'quote_only_service':
        return locale === 'pt-BR'
          ? 'Um dos serviços selecionados não está mais disponível. Atualize a página.'
          : 'One of the selected services is no longer available. Refresh the page.'
      case 'no_services_selected':
        return text.selectOne
      default:
        return checkoutServerError(code, locale) ?? genericError
    }
  }

  async function submit() {
    if (submitting) return
    errorMessage = undefined

    if (selected.size === 0) {
      errorMessage = text.selectOne
      return
    }
    // Every unreadable field is flagged, each beside its own input.
    const unreadable = adsIds.filter((id) => selected.has(id)).filter((id) => !checkSpend(id))
    if (unreadable.length > 0) return

    submitting = true
    try {
      const serviceIds = offers.map((offer) => offer.id).filter((id) => selected.has(id))
      const config: Partial<Record<CatalogServiceId, { monthlyAdSpend: number | undefined }>> = {}
      for (const id of adsIds) {
        if (selected.has(id)) config[id] = { monthlyAdSpend: spendOf(id) }
      }

      // Regenerate the idempotency key whenever the checkout payload changes:
      // a retry after a lost response must not bind the customer to a stale
      // package, while retrying the SAME payload reuses the key so Stripe's
      // Idempotency-Key dedupes it.
      const payload = { flow: 'subscription', serviceIds, config, term, locale, page: page.url.pathname, section: 'subscribe' }
      const result = await fetchCheckoutUrl({ ...payload, idempotencyKey: idempotencyKeyFor(JSON.stringify(payload)) })
      if (!result.ok) {
        errorMessage = errorMessageFor(result.errorCode)
        return
      }

      // Full-page redirect: the browser address bar visibly leaves our domain.
      window.location.assign(result.checkoutUrl)
    } catch (error) {
      // Fail loudly on the server log; keep the generic message user-facing.
      console.error('[checkout] subscription preparation failed', error)
      errorMessage = genericError
    } finally {
      submitting = false
    }
  }
</script>

<PackagePanel {locale} lead={text.lead}>
  <div class="build-flips">
    <TermSwitch {locale} discountPercent={termDiscountPercent(locale)} disabled={submitting} bind:term />
  </div>

  <div class="sub-list">
    {#each offers as offer (offer.id)}
      {@const id = offer.id}
      <div class="sub-row" class:on={selected.has(id)}>
        <label class="sub-check">
          <input
            type="checkbox"
            checked={selected.has(id)}
            onchange={() => toggle(id)}
            disabled={submitting}
          />
          <span class="sub-name">
            <b>{offer.name[locale]}</b>
            <i>{offer.description[locale]}</i>
          </span>
        </label>
        <span class="sub-price">
          <b>{#if offer.pricing.kind === 'term' && term === 'annual'}<s class="plan-was">{formatPrice(locale, offer.pricing.monthly[locale].monthly)}</s>{' '}{/if}{display(priceOf(offer))}</b>
          {#if offer.pricing.kind === 'term'}<small>{planTermName(locale, term)}</small>{/if}
          {#if isOneTime(offer)}<small>{text.oneTime}</small>{/if}
        </span>
        {#if offer.pricing.kind === 'ads-spend' && selected.has(id)}
          <label class="sub-spend">
            <span>{text.adSpendLabel}</span>
            <input
              type="text"
              inputmode="decimal"
              placeholder="0"
              value={spends[id] ?? ''}
              oninput={(e) => typeSpend(id, e.currentTarget.value)}
              onchange={() => checkSpend(id)}
              aria-invalid={spendErrors.has(id)}
              aria-describedby={spendErrors.has(id) ? `spend-error-${id}` : undefined}
              disabled={submitting}
            />
            <small>{text.adSpendHint}</small>
            {#if spendErrors.has(id)}<strong class="sub-error" id={`spend-error-${id}`} role="alert">{text.invalidSpend}</strong>{/if}
          </label>
        {/if}
      </div>
    {/each}
  </div>

  <div aria-live="polite" aria-atomic="true">
    {#if !onlyOneTime}
      <div class="sub-total">
        <span>{text.total}</span>
        <b>{display(totalOf(monthly))}<small>{text.perMonth}</small></b>
      </div>
    {/if}
    {#if oneTime.length > 0}
      <div class="sub-total">
        <span>{text.oneTime}</span>
        <b>{display(totalOf(oneTime))}</b>
      </div>
      {#if !onlyOneTime}
        <div class="sub-total">
          <span>{text.firstPayment}</span>
          <b>{display(totalOf(chosen))}</b>
        </div>
      {/if}
    {/if}
  </div>

  <form class="sub-checkout" onsubmit={(e) => { e.preventDefault(); submit() }}>
      {#if errorMessage}
        <p class="sub-error" role="alert">{errorMessage}</p>
      {/if}

      <button
        class="btn btn-solid"
        type="submit"
        disabled={submitting}
        aria-describedby={contractNames.length > 0 ? 'subscribe-contract' : undefined}
      >
        {submitting ? text.submitting : onlyOneTime ? text.payOnce : text.cta}
      </button>
      {#if contractNames.length > 0}<p class="sub-note" id="subscribe-contract">{packageTermNotice(locale, term, contractNames)}</p>{/if}
      <p class="sub-note">{text.secureNote}</p>
    </form>
</PackagePanel>
