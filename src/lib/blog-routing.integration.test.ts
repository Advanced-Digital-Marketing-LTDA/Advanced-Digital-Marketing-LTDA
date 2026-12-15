import { describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import LanguageSwitcher from './components/chrome/LanguageSwitcher.svelte'
import Nav from './components/chrome/Nav.svelte'

const state = vi.hoisted(() => ({ url: new URL('https://example.test/blog/'), data: { serverNow: new Date() } as Record<string, unknown> }))
vi.mock('$app/state', () => ({ page: state }))
vi.mock('$app/environment', () => ({ browser: false }))

describe('blog language switching', () => {
  it.each(['/blog/english-only-article/'])(
    'offers only the available English destination on %s', (path) => {
      state.url = new URL(`${path}?utm_source=synthetic`, 'https://example.test')
      const { body } = render(LanguageSwitcher)
      expect(body).toContain(`href="${path}" hreflang="en-US" aria-current="true"`)
      expect(body).not.toContain('hreflang="pt-BR"')
      expect(body).not.toContain('href="/pt-br/"')
    },
  )

  it.each([
    ['/blog/', '/blog/', '/pt-br/blog/'],
    ['/pt-br/blog/paperclip-review-coolify-codex/', '/blog/paperclip-review-coolify-codex/', '/pt-br/blog/paperclip-review-coolify-codex/'],
    ['/about/', '/about/', '/pt-br/sobre/'],
    ['/pt-br/contato/', '/contact/', '/pt-br/contato/'],
    ['/services/', '/services/', '/pt-br/servicos/'],
    ['/pt-br/servicos/technical-seo/', '/services/technical-seo/', '/pt-br/servicos/technical-seo/'],
  ])('preserves equivalent language destinations on %s', (path, english, portuguese) => {
    state.url = new URL(path, 'https://example.test')
    const { body } = render(LanguageSwitcher)
    expect(body).toContain(`href="${english}" hreflang="en-US"`)
    expect(body).toContain(`href="${portuguese}" hreflang="pt-BR"`)
  })

  it('preserves hidden checkout switching and unknown-route homepage destinations', () => {
    state.url = new URL('/pt-br/checkout/complete/?session_id=synthetic', 'https://example.test')
    expect(render(LanguageSwitcher).body).not.toContain('language-switcher')
    state.url = new URL('/unknown/', 'https://example.test')
    const { body } = render(LanguageSwitcher)
    expect(body).toContain('href="/" hreflang="en-US"')
    expect(body).toContain('href="/pt-br/" hreflang="pt-BR"')
  })

  it('links a translated pair by the server publishing day, not the device clock', () => {
    vi.useFakeTimers({ now: new Date('2026-12-21T12:00:00Z') })
    try {
      state.url = new URL('/blog/search-console-priorities/', 'https://example.test')
      state.data = { serverNow: new Date('2026-12-20T02:59:00Z') }
      expect(render(LanguageSwitcher).body).not.toContain('hreflang="pt-BR"')
      state.data = { serverNow: new Date('2026-12-20T03:00:00Z') }
      expect(render(LanguageSwitcher).body).toContain('href="/pt-br/blog/prioridades-search-console/" hreflang="pt-BR"')
    } finally {
      vi.useRealTimers()
      state.data = { serverNow: new Date() }
    }
  })

  it('fails loudly when the root layout did not send the server clock', () => {
    state.url = new URL('/blog/', 'https://example.test')
    state.data = {}
    try {
      expect(() => render(LanguageSwitcher).body).toThrow('Root layout data is missing serverNow')
    } finally {
      state.data = { serverNow: new Date() }
    }
  })

  it('links Portuguese navigation to the localized blog index', () => {
    state.url = new URL('/pt-br/', 'https://example.test')
    const header = render(Nav).body.match(/<header\b[\s\S]*?<\/header>/)?.[0]
    expect(header).toBeDefined()
    expect(header).toContain('href="/pt-br/blog/">Blog</a>')
  })
})
