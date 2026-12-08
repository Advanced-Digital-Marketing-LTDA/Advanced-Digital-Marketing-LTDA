import { describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import Footer from './components/chrome/Footer.svelte'

const state = vi.hoisted(() => ({ url: new URL('https://example.test/') }))
vi.mock('$app/state', () => ({ page: state }))
vi.mock('$app/environment', () => ({ browser: false }))

describe('footer credit link', () => {
  it.each([
    ['/about/', '/', 'SEO &amp; GEO Optimization and Website Design by Advanced Digital Marketing LTDA'],
    ['/pt-br/sobre/', '/pt-br/', 'Otimização SEO e GEO e Design de Sites por Advanced Digital Marketing LTDA'],
  ])('links to the locale homepage with localized text on %s', (path, home, text) => {
    state.url = new URL(path, 'https://example.test')
    const { body } = render(Footer)
    expect(body).toContain(`<a href="${home}">${text}</a>`)
  })
})
