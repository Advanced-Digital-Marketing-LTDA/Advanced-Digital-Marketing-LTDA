# Coolify deployment

This site runs as a Docker container on a self-hosted **Coolify** instance,
built from the repo's `Dockerfile` (SvelteKit 2 / Svelte 5, `adapter-node`).
Pages are **server-rendered** (SSR); the API routes (`/api/checkout/*`,
`/api/contact/submit`, `/api/health`) run on the same Node server inside the
container.

## Why Coolify + adapter-node

- Netlify's adapter and edge functions are gone: the locale routing that used
  to run at the Netlify edge now runs in `src/hooks.server.ts`.
- **Visitor country:** the Portuguese suggestion box shows only to visitors in
  Brazil and Portugal. `src/lib/locale-edge.ts` reads the country from
  Cloudflare's `CF-IPCountry` header and nothing else. When it is missing or
  unknown the box stays hidden, and a missing header is logged with the prefix
  `[visitor-country]`. Pages carry the visitor's country, so never add a
  Cloudflare rule that caches HTML.
- **Why SSR and not prerendering:** adapter-node serves prerendered files
  straight from disk, bypassing the SvelteKit `handle` hook — the locale
  redirect in `src/hooks.server.ts` and the visitor-country check would
  silently stop running. With `prerender = false` every page flows through `handle`,
  preserving the exact behavior the Netlify edge function provided.

## One-time setup in Coolify

1. **Create the application**: New resource → Dockerfile. Point it at this
   repository and the production branch (`main`).
2. **Build type**: Dockerfile (the repo ships one). The image listens on
   `PORT` (default `3000`); set `PORT=3000` on the application or let the
   default stand, and make sure the app's exposed port matches.
3. **Auto-deploy**: connect Coolify to GitHub with a webhook so pushes to
   `main` deploy automatically.
4. **Environment variables** (Application → Environment Variables) — never
   baked into the image; `.env` is excluded via `.dockerignore`:
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (the checkout for the
     English and Portuguese pages — see docs/stripe-checkout.md)
   - `PROTON_SMTP_USERNAME` (the custom-domain sending address),
     `PROTON_SMTP_TOKEN` (its Proton Mail SMTP token), optional
     `PROTON_SENDER_NAME`
   - `CONTACT_FORM_TOKEN_SECRET` (`openssl rand -hex 32`),
     `CONTACT_FORM_OWNER_EMAIL`
   - `FRAPPE_CRM_URL` (the https root of the CRM site), `FRAPPE_CRM_API_KEY`,
     `FRAPPE_CRM_API_SECRET` (verified contacts become CRM leads; see
     docs/contact-form.md)
   - `PUBLIC_SITE_URL=https://advanceddigitalmarketingltda.com`
   - Recommended: `ORIGIN=https://advanceddigitalmarketingltda.com` so
     SvelteKit generates absolute URLs from the canonical origin.
   - **Rate limiting behind the proxy (required):** adapter-node only reads a
     forwarded client address when it is configured to trust one. Set
     `ADDRESS_HEADER=X-Forwarded-For` and `XFF_DEPTH=2` (two trusted proxies:
     Cloudflare, then Coolify's reverse proxy; see "Cloudflare" below). Without these, every
     visitor shares the proxy/container address and the per-IP rate limiter
     throttles the whole site after a few aggregate requests.
   Full descriptions: `docs/stripe-checkout.md`,
   `docs/contact-form.md`, `.env.example`.
5. **Healthcheck**: point Coolify's healthcheck at `GET /api/health` (returns
   `200 {"status":"ok"}`; no side effects, no secrets).

## Cloudflare

Cloudflare proxies the main domain and `www`. Every other record is DNS only.

1. Copy every DNS record to Cloudflare as DNS only, including the Proton Mail
   (MX, SPF, DKIM), DMARC and verification records. Then change the nameservers
   at the registrar, wait two days, and check email and the subdomains.
2. Set SSL/TLS to Full (strict) and turn on Network → IP Geolocation.
3. In Coolify's proxy (Traefik), add the ranges from
   <https://www.cloudflare.com/ips/> to `forwardedHeaders.trustedIPs` on the
   HTTP and HTTPS entrypoints. Traefik then keeps the visitor address that
   Cloudflare forwards, and drops the header on requests from anywhere else.
4. Save `XFF_DEPTH=2` on the application without redeploying.
5. Turn on the Cloudflare proxy for the main domain and `www`, and delete the
   main domain's AAAA record. Cloudflare still serves IPv6 visitors.
6. About 10 minutes later, redeploy so `XFF_DEPTH=2` applies. If it applies
   while requests still arrive directly, the contact form and checkout fail
   because no visitor address is found.

## What the container does

- `Dockerfile` multi-stage: `node:24-alpine` build stage (`npm ci` →
  `npm run build` → `npm prune --omit=dev`), slim runtime stage with only
  `build/`, production `node_modules/` and `package.json`. Start command:
  `node build`.
- adapter-node keeps production `dependencies` external, so the runtime image
  carries `node_modules` (production only). Dev tooling and secrets never
  enter the image (`.dockerignore` excludes `.env*`, `.git`, `node_modules`,
  build artifacts, IDE/tool state).
- API routes resolve the client IP for rate limiting from
  `getClientAddress()`. With adapter-node that only reads `X-Forwarded-For`
  when `ADDRESS_HEADER=X-Forwarded-For` and `XFF_DEPTH=2` are set (step 4
  above) — without them every visitor shares the proxy address and the whole
  site shares one rate-limit bucket.

## Rollback

- Code rollback: redeploy an older commit from the Coolify UI.
- The container is stateless (in-memory rate-limit and verification maps
  reset on restart); production data lives in third-party services (Stripe,
  Proton Mail), never in the container.
