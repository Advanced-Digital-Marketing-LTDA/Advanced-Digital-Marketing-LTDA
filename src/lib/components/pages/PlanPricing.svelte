<script lang="ts">
  /**
   * Website or app subscription plans (user-defined spec); `product` picks which.
   *
   * One switch picks the term: 1-year (default, shown as a discount against the
   * month-to-month price) or month to month at 2×. Apps get a second switch for
   * the framework: Svelte (default) or Next.js at a surcharge, and a third for
   * the new-features add-on, which the maintenance card never carries. Each plan card
   * starts a monthly Stripe Checkout subscription, server-priced in the page's
   * currency (dollars on en-US, reais on pt-BR). Activated by
   * STRIPE_SECRET_KEY — see docs/stripe-checkout.md.
   */
  import {
    ANNUAL_DISCOUNT_PERCENT,
    PLAN_TIERS,
    carriesFeatures,
    featuresPrice,
    formatPlanPrice,
    planExternalReference,
    planName,
    planPrice,
    planTermName,
    planTermNotice,
    planTotal,
    planTitle,
    type PlanProduct,
    type PlanTier,
    type PlanTerm,
  } from '$lib/plans'
  import type { Locale } from '$lib/locale'
  import { C, L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import { words } from '$lib/text'
  import { page } from '$app/state'
  import { checkoutServerError, createIdempotencyKeys, fetchCheckoutUrl, type CheckoutSection } from '$lib/client/checkout'
  import TermSwitch from './TermSwitch.svelte'

  /** What a section sells. An app is then built in one of the FRAMEWORKS. */
  type Offer = 'website' | 'app'
  const FRAMEWORKS = ['app', 'nextjs-app'] as const satisfies readonly PlanProduct[]
  type Framework = (typeof FRAMEWORKS)[number]
  const FRAMEWORK_NAMES: Record<Framework, string> = { app: 'Svelte', 'nextjs-app': 'Next.js' }

  let { locale, product }: { locale: Locale; product: Offer } = $props()

  type TierCopy = { desc: string; items: string[] }
  type OfferCopy = { kicker: string; heading: string; lead: string; plans: Record<PlanTier, TierCopy> }
  type PlanCopy = { products: Record<Offer, OfferCopy> } & Record<
    | 'frameworkLabel'
    | 'featuresLabel'
    | 'featuresOff'
    | 'featuresOn'
    | 'featuresItem'
    | 'discountBasis'
    | 'perMonth'
    | 'cta'
    | 'submitting'
    | 'genericError'
    | 'invalidPlan',
    string
  >

  const copy: CopySource<PlanCopy> = {
    products: {
      website: {
        kicker: L('Websites', 'Sites'),
        heading: L('Your website is free with a monthly plan.', 'Seu site é grátis com um plano mensal.'),
        lead: L('Built on Astro for speed and near-perfect Core Web Vitals. Edit and build pages by drag and drop in TinaCMS. New sites, migrations and ecommerce all cost the same. Ecommerce plans do not include product management.', 'Feito em Astro para ser rápido, com Core Web Vitals quase perfeitos. Edite e monte páginas arrastando e soltando no TinaCMS. Sites novos, migrações e e-commerce custam o mesmo. Os planos de e-commerce não incluem gestão de produtos.'),
        plans: {
          maintenance: {
            desc: L('A free website, plus the maintenance that keeps it running.', 'Um site grátis, com a manutenção que o mantém funcionando.'),
            items: [
              L('Website included', 'Site incluído'),
              L('Maintenance to keep your site online', 'Manutenção para manter seu site no ar'),
              L('Edit anything on your site yourself', 'Edite o que quiser no seu site'),
            ],
          },
          pages: {
            desc: L('Everything in Website, and we add new pages for you.', 'Tudo do plano Site, e nós criamos novas páginas para você.'),
            items: [
              L('Everything in Website', 'Tudo do plano Site'),
              L('New pages in your existing design', 'Novas páginas no design atual do site'),
            ],
          },
          design: {
            desc: L('Everything in Website + New Pages, and we change the design for you.', 'Tudo do plano Site + Novas Páginas, e nós mudamos o design para você.'),
            items: [
              L('Everything in Website + New Pages', 'Tudo do plano Site + Novas Páginas'),
              L('Design changes', 'Mudanças de design'),
              L('Tweaks when you ask for them', 'Ajustes quando você pedir'),
            ],
          },
        },
      },
      app: {
        kicker: C('Apps'),
        heading: L('Your app is free with a monthly plan.', 'Seu app é grátis com um plano mensal.'),
        lead: L('We build your app in Svelte and keep it running. Next.js costs more because it is more complex. App plans are separate from website plans.', 'Criamos seu app em Svelte e o mantemos funcionando. Next.js custa mais porque é mais complexo. Os planos de app são separados dos planos de site.'),
        plans: {
          maintenance: {
            desc: L('A free app, plus the maintenance that keeps it running.', 'Um app grátis, com a manutenção que o mantém funcionando.'),
            items: [
              L('App included', 'App incluído'),
              L('Maintenance to keep your app running', 'Manutenção para manter seu app funcionando'),
              L('Maintenance only, no new features', 'Somente manutenção, sem novas funcionalidades'),
            ],
          },
          pages: {
            desc: L('Everything in App, and we add new screens for you.', 'Tudo do plano App, e nós criamos novas telas para você.'),
            items: [
              L('Everything in App', 'Tudo do plano App'),
              L('New screens in your existing design', 'Novas telas no design atual do app'),
            ],
          },
          design: {
            desc: L('Everything in App + New Screens, and we change the design for you.', 'Tudo do plano App + Novas Telas, e nós mudamos o design para você.'),
            items: [
              L('Everything in App + New Screens', 'Tudo do plano App + Novas Telas'),
              L('Design changes', 'Mudanças de design'),
              L('Tweaks when you ask for them', 'Ajustes quando você pedir'),
            ],
          },
        },
      },
    },
    frameworkLabel: C('Framework'),
    featuresLabel: L('New features', 'Novas funcionalidades'),
    featuresOff: L('Not included', 'Não incluídas'),
    featuresOn: L('Add', 'Adicionar'),
    featuresItem: L('Add new features to your app freely', 'Adicione novas funcionalidades ao seu app livremente'),
    discountBasis: L('vs month to month', 'em relação ao mês a mês'),
    perMonth: L('Per month', 'Por mês'),
    cta: L('Subscribe with Stripe', 'Assinar com Stripe'),
    submitting: L('Opening Stripe...', 'Abrindo o Stripe...'),
    genericError: L('Could not start the Stripe payment. Please try again.', 'Não foi possível iniciar o pagamento pelo Stripe. Tente novamente.'),
    invalidPlan: L('Invalid plan selection. Refresh the page.', 'Seleção inválida. Atualize a página.'),
  }

  let text = $derived(resolveCopy<PlanCopy>(copy, locale))
  let offer = $derived(text.products[product])
  let term = $state<PlanTerm>('annual')
  let section = $derived<CheckoutSection>(product === 'website' ? 'builds' : 'apps')
  let framework = $state<Framework>('app')
  let selected = $derived<PlanProduct>(product === 'app' ? framework : product)
  let features = $state(false)
  const selectionOf = (tier: PlanTier, onTerm: PlanTerm) => ({
    product: selected,
    tier,
    term: onTerm,
    features: features && carriesFeatures(selected, tier),
  })
  let nextjsExtra = $derived(planPrice(locale, 'nextjs-app', 'maintenance', term) - planPrice(locale, 'app', 'maintenance', term))
  let submitting = $state<PlanTier | undefined>(undefined)
  let errorMessage = $state<string | undefined>(undefined)
  const idempotencyKeyFor = createIdempotencyKeys()

  function errorMessageFor(code: string | undefined): string {
    if (code === 'invalid_plan') return text.invalidPlan
    return checkoutServerError(code, locale) ?? text.genericError
  }

  async function subscribe(tier: PlanTier) {
    if (submitting) return
    errorMessage = undefined
    submitting = tier
    try {
      const payload = { flow: 'plan', plan: planExternalReference(selectionOf(tier, term)), locale, page: page.url.pathname, section }
      const result = await fetchCheckoutUrl({ ...payload, idempotencyKey: idempotencyKeyFor(JSON.stringify(payload)) })
      if (!result.ok) {
        errorMessage = errorMessageFor(result.errorCode)
        return
      }

      // Full-page redirect: the browser address bar visibly leaves our domain.
      window.location.assign(result.checkoutUrl)
    } catch (error) {
      // Fail loudly on the client log; keep the generic message user-facing.
      console.error('[checkout] plan subscription failed', error)
      errorMessage = text.genericError
    } finally {
      submitting = undefined
    }
  }
</script>

<section class="paper-sec build-panel" id={section}>
  <div class="kanji ink-stroke" style="left:-6vw;bottom:-10%" aria-hidden="true">作</div>
  <div class="sec-inner">
    <span class="sec-jp rise">{offer.kicker}<span class="font-jp">作</span></span>
    <h2 class="shear">{#each words(offer.heading) as word, i}<span class="w">{word}{i < words(offer.heading).length - 1 ? ' ' : ''}</span>{/each}</h2>
    <p class="sec-lead rise">{offer.lead}</p>

    <div class="build-flips">
      <TermSwitch {locale} discountPercent={ANNUAL_DISCOUNT_PERCENT} disabled={submitting !== undefined} bind:term />
      {#if product === 'app'}
        <div class="flip-group">
          <span class="flip-label">{text.frameworkLabel}</span>
          <div class="flip" role="group" aria-label={text.frameworkLabel}>
            {#each FRAMEWORKS as f (f)}
              <button type="button" aria-pressed={framework === f} onclick={() => (framework = f)} disabled={submitting !== undefined}>{FRAMEWORK_NAMES[f]}{#if f === 'nextjs-app'}<span class="plan-off">+{formatPlanPrice(locale, nextjsExtra)}</span>{/if}</button>
            {/each}
          </div>
        </div>
        <div class="flip-group">
          <span class="flip-label">{text.featuresLabel}</span>
          <div class="flip" role="group" aria-label={text.featuresLabel}>
            {#each [false, true] as on (on)}
              <button type="button" aria-pressed={features === on} onclick={() => (features = on)} disabled={submitting !== undefined}>{on ? text.featuresOn : text.featuresOff}{#if on}<span class="plan-off">+{formatPlanPrice(locale, featuresPrice(locale, term))}</span>{/if}</button>
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <div class="opt-grid">
      {#each PLAN_TIERS as tier (tier)}
        {@const ctaText = submitting === tier ? text.submitting : text.cta}
        {@const selection = selectionOf(tier, term)}
        <article class="opt">
          <h3 class="opt-name">{planName(locale, selected, tier)}</h3>
          <p class="opt-price">
            {#if term === 'annual'}<s class="plan-was">{formatPlanPrice(locale, planTotal(locale, selectionOf(tier, 'monthly')))}</s>{/if}
            {formatPlanPrice(locale, planTotal(locale, selection))}
          </p>
          <p class="opt-per">{text.perMonth} · {planTermName(locale, term)}</p>
          {#if term === 'annual'}<p class="plan-save">-{ANNUAL_DISCOUNT_PERCENT}% {text.discountBasis}</p>{/if}
          <p class="opt-desc">{offer.plans[tier].desc}</p>
          <ul class="opt-list">
            {#each offer.plans[tier].items as item (item)}<li>{item}</li>{/each}
            {#if selection.features}<li>{text.featuresItem}</li>{/if}
          </ul>
          <p class="sub-note">{planTermNotice(locale, term)}</p>
          <button class="btn btn-solid" type="button" aria-label={`${ctaText}: ${planTitle(locale, selected, tier, term)}${selection.features ? ` + ${text.featuresLabel}` : ''}`} onclick={() => subscribe(tier)} disabled={submitting !== undefined}>
            {ctaText}
          </button>
        </article>
      {/each}
    </div>
    {#if errorMessage}
      <p class="sub-error" role="alert">{errorMessage}</p>
    {/if}
  </div>
</section>
