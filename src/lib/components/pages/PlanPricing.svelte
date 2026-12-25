<script lang="ts">
  /**
   * Website or app subscription plans (user-defined spec); `product` picks which.
   *
   * One switch picks the term: 1-year (default, shown as a discount against the
   * month-to-month price) or month to month at 2×. Each plan card
   * starts a monthly Stripe Checkout subscription, server-priced in the page's
   * currency (dollars on en-US, reais on pt-BR). Activated by
   * STRIPE_SECRET_KEY — see docs/stripe-checkout.md.
   */
  import {
    ANNUAL_DISCOUNT_PERCENT,
    PLAN_TIERS,
    PLAN_NAMES,
    PLAN_TERMS,
    PLAN_TERM_NAMES,
    formatPlanPrice,
    planExternalReference,
    planPrice,
    planTermNotice,
    type PlanProduct,
    type PlanTier,
    type PlanTerm,
  } from '$lib/plans'
  import type { Locale } from '$lib/locale'
  import { words } from '$lib/text'
  import { fetchCheckoutUrl } from '$lib/client/checkout'

  let { locale, product }: { locale: Locale; product: PlanProduct } = $props()

  const copy = {
    'en-US': {
      products: {
        website: {
          kicker: 'Websites',
          heading: 'Your website is free with a monthly plan.',
          lead: 'Built on Astro for speed and near-perfect Core Web Vitals. Edit and build pages by drag and drop in TinaCMS. New sites, migrations and ecommerce all cost the same. Ecommerce plans do not include product management.',
          plans: {
            maintenance: {
              desc: 'A free website, plus the maintenance that keeps it running.',
              items: ['Website included', 'Maintenance to keep your site online', 'Edit anything on your site yourself'],
            },
            pages: {
              desc: 'Everything in Website, and we add new pages for you.',
              items: ['Everything in Website', 'New pages in your existing design'],
            },
            design: {
              desc: 'Everything in Website + New Pages, and we change the design for you.',
              items: ['Everything in Website + New Pages', 'Design changes', 'Tweaks when you ask for them'],
            },
          },
        },
        app: {
          kicker: 'Apps',
          heading: 'Your app is free with a monthly plan.',
          lead: 'We build your app and keep it running. App plans are separate from website plans.',
          plans: {
            maintenance: {
              desc: 'A free app, plus the maintenance that keeps it running.',
              items: ['App included', 'Maintenance to keep your app running'],
            },
            pages: {
              desc: 'Everything in App, and we add new screens for you.',
              items: ['Everything in App', 'New screens in your existing design'],
            },
            design: {
              desc: 'Everything in App + New Screens, and we change the design for you.',
              items: ['Everything in App + New Screens', 'Design changes', 'Tweaks when you ask for them'],
            },
          },
        },
      },
      termLabel: 'Term',
      discountBasis: 'vs month to month',
      perMonth: 'Per month',
      cta: 'Subscribe with Stripe',
      submitting: 'Opening Stripe...',
      genericError: 'Could not start the Stripe payment. Please try again.',
      missingCredentials: 'Payments are not configured yet. Please try again later.',
      rateLimited: 'Too many attempts. Please try again in a few minutes.',
      invalidPlan: 'Invalid plan selection. Refresh the page.',
    },
    'pt-BR': {
      products: {
        website: {
          kicker: 'Sites',
          heading: 'Seu site é grátis com um plano mensal.',
          lead: 'Feito em Astro para ser rápido, com Core Web Vitals quase perfeitos. Edite e monte páginas arrastando e soltando no TinaCMS. Sites novos, migrações e e-commerce custam o mesmo. Os planos de e-commerce não incluem gestão de produtos.',
          plans: {
            maintenance: {
              desc: 'Um site grátis, com a manutenção que o mantém funcionando.',
              items: ['Site incluído', 'Manutenção para manter seu site no ar', 'Edite o que quiser no seu site'],
            },
            pages: {
              desc: 'Tudo do plano Site, e nós criamos novas páginas para você.',
              items: ['Tudo do plano Site', 'Novas páginas no design atual do site'],
            },
            design: {
              desc: 'Tudo do plano Site + Novas Páginas, e nós mudamos o design para você.',
              items: ['Tudo do plano Site + Novas Páginas', 'Mudanças de design', 'Ajustes quando você pedir'],
            },
          },
        },
        app: {
          kicker: 'Apps',
          heading: 'Seu app é grátis com um plano mensal.',
          lead: 'Criamos seu app e o mantemos funcionando. Os planos de app são separados dos planos de site.',
          plans: {
            maintenance: {
              desc: 'Um app grátis, com a manutenção que o mantém funcionando.',
              items: ['App incluído', 'Manutenção para manter seu app funcionando'],
            },
            pages: {
              desc: 'Tudo do plano App, e nós criamos novas telas para você.',
              items: ['Tudo do plano App', 'Novas telas no design atual do app'],
            },
            design: {
              desc: 'Tudo do plano App + Novas Telas, e nós mudamos o design para você.',
              items: ['Tudo do plano App + Novas Telas', 'Mudanças de design', 'Ajustes quando você pedir'],
            },
          },
        },
      },
      termLabel: 'Prazo',
      discountBasis: 'em relação ao mês a mês',
      perMonth: 'Por mês',
      cta: 'Assinar com Stripe',
      submitting: 'Abrindo o Stripe...',
      genericError: 'Não foi possível iniciar o pagamento pelo Stripe. Tente novamente.',
      missingCredentials: 'O pagamento ainda não está configurado. Tente novamente mais tarde.',
      rateLimited: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
      invalidPlan: 'Seleção inválida. Atualize a página.',
    },
  } as const

  let text = $derived(copy[locale])
  let offer = $derived(text.products[product])
  let term = $state<PlanTerm>('annual')
  let submitting = $state<PlanTier | undefined>(undefined)
  let errorMessage = $state<string | undefined>(undefined)
  // One idempotency key per selection (tier:term), reused across retries: if
  // the server created the checkout but the response was lost, retrying the
  // SAME plan must reuse the key so Stripe dedupes instead of creating a
  // second payable checkout. A new selection generates a new key.
  let idempotencyKey = ''
  let keySelection = ''

  function errorMessageFor(code: string | undefined): string {
    switch (code) {
      case 'invalid_plan':
        return text.invalidPlan
      case 'missing_credentials':
        return text.missingCredentials
      case 'rate_limited':
        return text.rateLimited
      default:
        return text.genericError
    }
  }

  async function subscribe(tier: PlanTier) {
    if (submitting) return
    errorMessage = undefined
    submitting = tier
    try {
      const selection = planExternalReference(product, tier, term)
      if (selection !== keySelection) {
        idempotencyKey = crypto.randomUUID()
        keySelection = selection
      }
      const result = await fetchCheckoutUrl({ flow: 'plan', plan: selection, idempotencyKey, locale })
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

<section class="paper-sec build-panel" id={product === 'website' ? 'builds' : 'apps'}>
  <div class="kanji ink-stroke" style="left:-6vw;bottom:-10%" aria-hidden="true">作</div>
  <div class="sec-inner">
    <span class="sec-jp rise">{offer.kicker}<span class="font-jp">作</span></span>
    <h2 class="shear">{#each words(offer.heading) as word, i}<span class="w">{word}{i < words(offer.heading).length - 1 ? ' ' : ''}</span>{/each}</h2>
    <p class="sec-lead rise">{offer.lead}</p>

    <div class="build-flips">
      <div class="flip-group">
        <span class="flip-label">{text.termLabel}</span>
        <div class="flip" role="group" aria-label={text.termLabel}>
          {#each PLAN_TERMS as t (t)}
            <button type="button" aria-pressed={term === t} onclick={() => (term = t)} disabled={submitting !== undefined}>{PLAN_TERM_NAMES[locale][t]}{#if t === 'annual'}<span class="plan-off">-{ANNUAL_DISCOUNT_PERCENT}%</span>{/if}</button>
          {/each}
        </div>
      </div>
    </div>

    <div class="opt-grid" aria-live="polite">
      {#each PLAN_TIERS as tier (tier)}
        <article class="opt">
          <h3 class="opt-name">{PLAN_NAMES[locale][product][tier]}</h3>
          <p class="opt-price">
            {#if term === 'annual'}<s class="plan-was">{formatPlanPrice(locale, planPrice(locale, product, tier, 'monthly'))}</s>{/if}
            {formatPlanPrice(locale, planPrice(locale, product, tier, term))}
          </p>
          <p class="opt-per">{text.perMonth} · {PLAN_TERM_NAMES[locale][term]}</p>
          {#if term === 'annual'}<p class="plan-save">-{ANNUAL_DISCOUNT_PERCENT}% {text.discountBasis}</p>{/if}
          <p class="opt-desc">{offer.plans[tier].desc}</p>
          <ul class="opt-list">
            {#each offer.plans[tier].items as item (item)}<li>{item}</li>{/each}
          </ul>
          <button class="btn btn-solid" type="button" onclick={() => subscribe(tier)} disabled={submitting !== undefined}>
            {submitting === tier ? text.submitting : text.cta}
          </button>
        </article>
      {/each}
    </div>
    {#if errorMessage}
      <p class="sub-error" role="alert">{errorMessage}</p>
    {/if}
    <p class="opt-note">{planTermNotice(locale, term)}</p>
  </div>
</section>
