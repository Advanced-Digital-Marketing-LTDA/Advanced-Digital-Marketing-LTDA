# Stripe checkout (en-US and pt-BR)

Stripe is the site's only payment provider. The English and Portuguese pages
both use the same **Stripe hosted Checkout** (activated by
`STRIPE_SECRET_KEY`). Everything is billed in the page's currency: USD on
en-US, BRL on pt-BR.

## How it works

```text
en-US or pt-BR configurator / plan button
    ↓  POST /api/checkout/stripe  { flow: 'subscription' | 'plan', locale: 'en-US' | 'pt-BR', ... }
Server validates selections and derives the amounts (never trusts the browser)
    ↓  POST https://api.stripe.com/v1/checkout/sessions
Stripe creates a hosted Checkout Session (monthly subscription, or a single payment for one-time services alone)
    ↓  returns id + url (https://checkout.stripe.com/...)
Browser is redirected to Stripe's hosted checkout
    ↓
Customer pays; Stripe redirects to /checkout/complete/ (en-US) or
/pt-br/checkout/complete/ (pt-BR) with ?session_id=…
    ↓  GET /v1/checkout/sessions/{id} verifies payment_status === 'paid'
```

- **Pricing:** service packages use the per-locale prices in
  `src/lib/catalog.ts`; the ads fee is 5% of the monthly spend with a minimum
  of $100 or R$ 250 (`adSpendFee`). Website and app plans use the
  per-locale table in `src/lib/plans.ts` (`PLAN_BASE_PRICE`, plus `PRODUCT_SURCHARGE` for Svelte and Next.js apps
  and `APP_FEATURES_PRICE` for the new-features add-on, its own line item).
  The add-on is sold with the New Screens and Design Changes app plans only; the
  endpoint rejects it on app maintenance with 400 `invalid_plan`.
  All amounts are derived server-side.
- **Package term:** Technical SEO (id `seo-content`, technical fixes and four articles included), GEO, Social Media Management and CRM Management cost $300 / R$ 750 a month with a
  1-year minimum term or $600 / R$ 1,500 month to month. Backlinks cost
  $600 / R$ 1,500 or $1,200 / R$ 3,000. Conversion Tracking costs
  $100 / R$ 250 with the 1-year minimum term or $200 / R$ 500 month to month. The
  term is in the line-item name, next to Stripe's pay button, in the
  `client_reference_id`, e.g. `package:seo-content:annual+paid-search`, and in
  the subscription's metadata (`term`).
- **One-time services:** Core Web Vitals optimization (id `core-web-vitals`)
  costs $200 / R$ 500 and is charged once. Its catalog pricing (`kind: 'one-time'`)
  has one price per locale and no term, so the 1-year discount never applies to it.
  Its line item has no `recurring`, which Stripe charges once. Alone, the session is
  `mode=payment` and creates no subscription. With monthly services, the session is
  `mode=subscription` and Stripe puts the one-time item on the first invoice only.
  `amount_total` is that first payment: the monthly total plus the one-time price.
  The reference carries no term for it, e.g. `package:seo-content:annual+core-web-vitals`.
- **Plan term:** prices are for a 1-year minimum term, billed monthly;
  month to month costs 2×. The term is in the line-item name, in the
  `client_reference_id` (`plan:<website|app|nextjs-app>:<tier>:<annual|monthly>`, plus `:features` with the add-on) and next to
  Stripe's pay button (`custom_text[submit][message]`). Stripe does not enforce
  the minimum term; cancellations are handled in the Stripe dashboard.
- **Cancelling a 1-year term early:** the remaining months become due in full, except when an individual consumer in Brazil cancels under the 7-day refund in the Terms.
  The Terms page, the text under the package checkout button and Stripe's page say so
  (`withEarlyCancel` in `src/lib/plans.ts`). Nothing charges those months
  automatically, and nothing issues the 7-day refund automatically: refund the
  payment and cancel the subscription in the Stripe dashboard.
- **Locale:** the endpoint accepts `locale: 'en-US'` or `'pt-BR'` and rejects
  anything else with 400 `invalid_locale`. The locale picks the line-item
  names, the currency, the language of Stripe's page (`locale`: `en` or
  `pt-BR`) and the return URLs: success `/checkout/complete/` or
  `/pt-br/checkout/complete/`; cancel goes back to the page and section the
  buyer left. The browser names them (`page`, `section`) and the endpoint
  accepts only a page that has that section: `subscribe` on Pricing, `builds`
  and `apps` on Pricing, Services and Web Development (400 `invalid_return_page`).
- **Client:** `SubscribeSection.svelte` (the package builder, on `/pricing/`
  and `/pt-br/precos/`) and `PlanPricing.svelte`
  render the full checkout form on both locales, show the amounts Stripe charges, and POST
  to `/api/checkout/stripe` (`fetchCheckoutUrl` in `src/lib/client/checkout.ts`).
- **Opening the builder with a service ticked:** `?preselect=<catalog id>` on the
  Pricing page ticks that one service. An unknown id ticks nothing and logs a
  warning.
- **Return pages:** `/checkout/complete/` and `/pt-br/checkout/complete/`
  share one loader (`src/lib/server/stripe-completion.ts`) that verifies
  `session_id` live against Stripe before claiming success; only
  `payment_status: paid` renders "approved" (open/processing → pending;
  complete-but-unpaid → truthfully unconfirmed), and only for sessions bound
  to a checkout this server created (reference, amount and currency).
- **Old prices:** `src/lib/server/retired-checkouts.ts` keeps the amounts of
  every checkout opened before the December 2026 prices, so a payment made at
  an old amount is still recognized. Existing subscriptions keep the amount
  they started with: Stripe bills the price stored on the subscription.
- **Webhook:** `POST /api/webhooks/stripe` verifies the `stripe-signature`
  header with `STRIPE_WEBHOOK_SECRET` (signed payload `<ts>.<body>`,
  HMAC-SHA256, 5-minute recency) and emails the owner on
  `checkout.session.completed` or `checkout.session.async_payment_succeeded`
  (a payment method that settles later) with `payment_status: paid`. Redeliveries are
  deduped in memory by event id.

## Environment variables (Coolify → Environment Variables)

| Variable | Purpose |
|---|---|
| `STRIPE_SECRET_KEY` | Server-side API key (`sk_live_...` in prod, `sk_test_...` in test). Missing → the checkout endpoint returns 503 `missing_credentials` and the forms show "Payments are not configured yet" / "O pagamento ainda não está configurado". |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret (`whsec_...`); missing → the webhook endpoint refuses with 503. |

No publishable key is needed: the site never embeds Stripe.js — the server
creates the hosted session and the browser redirects to its URL.

## Stripe setup

1. Create the Stripe account and get the **Secret key** (Dashboard →
   Developers → API keys). Set `STRIPE_SECRET_KEY` on Coolify.
2. Create a webhook endpoint in the Stripe Dashboard → Developers → Webhooks:
   URL `https://<site>/api/webhooks/stripe`, events
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Copy the signing secret into
   `STRIPE_WEBHOOK_SECRET`.
3. The prices live in the catalog/plans tables — update the
   tables (and their display copy) to change prices; the server never reads a
   browser amount.

## Money hygiene

- Amounts are integer cents at the Stripe boundary (`unit_amount =
  round(amount × 100)`); no float drift reaches the API.
- The forms display the same numbers the server charges, from the same tables.
- `idempotencyKey` (UUID, reused per unchanged payload) maps to Stripe's
  `Idempotency-Key` header, deduping double-submits.

## Testing

`npm run test` covers: package quotes (term/fixed/ads/one-time/floor/invalid), session
creation (form body, currency, term message, URL validation, error mapping),
the endpoint (validation, both locales' names and return URLs, 503 missing
creds, upstream status mapping, rate limit), both return pages
(paid/pending/unconfirmed/missing/error/rate-limit, and old amounts),
and the webhook (signature, paid → owner email, dedupe, ignored types). All
Stripe calls are mocked — no real API requests.
