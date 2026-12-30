// Server-rendered (SSR) — see docs/coolify-deployment.md. adapter-node serves
// prerendered files straight from disk, bypassing the `handle` hook, which
// would silently kill the locale redirect in src/hooks.server.ts and the
// visitor-country lookup in +layout.server.ts.
export const prerender = false
export const trailingSlash = 'always'
