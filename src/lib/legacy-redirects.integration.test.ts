import { describe, expect, it, vi } from 'vitest'
import type { RequestEvent } from '@sveltejs/kit'
import { handle } from '../hooks.server'

function eventFor(path: string, method = 'GET'): RequestEvent {
  const url = new URL(path, 'https://example.test')
  return {
    url,
    request: new Request(url, { method }),
    cookies: { get: () => undefined, set: vi.fn(), delete: vi.fn() },
  } as unknown as RequestEvent
}

describe('legacy legal-page redirects', () => {
  it.each([
    ['/privacy-policy/', 'https://example.test/privacy/'],
    ['/privacy-policy', 'https://example.test/privacy/'],
    ['/terms-of-service/', 'https://example.test/terms/'],
    ['/terms-of-service', 'https://example.test/terms/'],
    ['/politica-de-privacidade/', 'https://example.test/pt-br/privacidade/'],
    ['/politica-de-privacidade', 'https://example.test/pt-br/privacidade/'],
    ['/privacy-policy/?utm_source=sms', 'https://example.test/privacy/?utm_source=sms'],
    ['/Privacy-Policy/', 'https://example.test/privacy/'],
    ['/TERMS-OF-SERVICE', 'https://example.test/terms/'],
  ])('permanently redirects %s to %s', async (path, location) => {
    const resolve = vi.fn()
    const response = await handle({ event: eventFor(path), resolve })
    expect(response.status).toBe(301)
    expect(response.headers.get('Location')).toBe(location)
    expect(resolve).not.toHaveBeenCalled()
  })

  it.each([
    ['/privacy-policy/?token=synthetic.token', 'no-referrer'],
    ['/privacy-policy/?utm_source=sms', null],
  ])('sets the referrer policy on the redirect from %s to %s', async (path, policy) => {
    const response = await handle({ event: eventFor(path), resolve: vi.fn() })
    expect(response.status).toBe(301)
    expect(response.headers.get('Referrer-Policy')).toBe(policy)
  })

  it('redirects a HEAD request too', async () => {
    const response = await handle({ event: eventFor('/privacy-policy/', 'HEAD'), resolve: vi.fn() })
    expect(response.status).toBe(301)
    expect(response.headers.get('Location')).toBe('https://example.test/privacy/')
  })

  it.each([
    ['/privacy/', 'GET'],
    ['/terms/', 'GET'],
    ['/pt-br/privacidade/', 'GET'],
    ['/privacy-policy/extra/', 'GET'],
    ['/privacy-policy/', 'POST'],
  ])('passes %s (%s) to the router without redirecting', async (path, method) => {
    const routed = new Response('page')
    const resolve = vi.fn(async () => routed)
    const response = await handle({ event: eventFor(path, method), resolve })
    expect(resolve).toHaveBeenCalledOnce()
    expect(response).toBe(routed)
    expect(response.headers.get('Location')).toBeNull()
  })
})
