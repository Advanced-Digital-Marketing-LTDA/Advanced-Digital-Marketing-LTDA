import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Cookies, RequestEvent } from '@sveltejs/kit'
import { handle } from '../hooks.server'
import { load } from '../routes/+layout.server'
import { portugueseSuggestion } from './locale'
import { countryFromCloudflare } from './locale-edge'

type Visitor = { country?: string; language?: string; method?: string }

function eventFor(path: string, { country, language, method = 'GET' }: Visitor) {
  const url = new URL(path, 'https://example.test')
  const cookies: Partial<Cookies> = { get: (name) => (name === 'language' ? language : undefined) }
  const headers: Record<string, string> = country === undefined ? {} : { 'cf-ipcountry': country }
  const event: Partial<RequestEvent> = { url, cookies: cookies as Cookies, request: new Request(url, { method, headers }) }
  return event
}

async function suggestionFor(path: string, visitor: Visitor) {
  const data = await load(eventFor(path, visitor) as Parameters<typeof load>[0])
  if (!data) throw new Error('The root layout returned no data')
  return data.portugueseSuggestion
}

const respond = (path: string, visitor: Visitor) =>
  handle({ event: eventFor(path, visitor) as RequestEvent, resolve: async () => new Response('page') })

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Portuguese suggestion sent with the page', () => {
  const pages = ['/', '/about/', '/pricing/', '/contact/', '/services/', '/services/technical-seo/', '/privacy/', '/terms/', '/blog/']

  it.each(pages)('is sent to visitors in Brazil on %s', async (path) => {
    expect(await suggestionFor(path, { country: 'BR' })).toBe('BR')
  })

  it.each(pages)('is sent to visitors in Portugal on %s', async (path) => {
    expect(await suggestionFor(path, { country: 'PT' })).toBe('PT')
  })

  it.each(pages)('is not sent to visitors elsewhere on %s', async (path) => {
    expect(await suggestionFor(path, { country: 'US' })).toBeNull()
  })

  it('is not sent when the country is unknown, even with a Portuguese language cookie', async () => {
    expect(await suggestionFor('/', { language: 'pt-BR' })).toBeNull()
    expect(await suggestionFor('/', { country: 'XX', language: 'pt-BR' })).toBeNull()
  })

  it.each(['BR', 'PT'])('is not shown to a visitor in %s who chooses English after the page data loaded', async (country) => {
    const sent = await suggestionFor('/about/', { country })
    expect(portugueseSuggestion({ portugueseSuggestion: sent }, 'language=en-US')).toBeNull()
  })
})

describe('homepage redirect', () => {
  it('sends a Portuguese language cookie to /pt-br/ and keeps the search string', async () => {
    const response = await respond('/?utm_source=newsletter', { language: 'pt-BR' })
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('https://example.test/pt-br/?utm_source=newsletter')
  })

  it.each(['BR', 'PT'])('keeps a first visit from %s on the English homepage', async (country) => {
    expect((await respond('/', { country })).status).toBe(200)
  })

  it('does not redirect other pages or other methods', async () => {
    expect((await respond('/about/', { language: 'pt-BR' })).status).toBe(200)
    expect((await respond('/', { language: 'pt-BR', method: 'POST' })).status).toBe(200)
  })
})

describe('countryFromCloudflare', () => {
  it('reads and normalizes the Cloudflare header without logging', () => {
    expect(countryFromCloudflare(new Headers({ 'CF-IPCountry': ' br ' }))).toBe('BR')
    expect(console.error).not.toHaveBeenCalled()
  })

  it('ignores country headers that do not come from Cloudflare', () => {
    expect(countryFromCloudflare(new Headers({ 'bunny-country': 'BR', 'x-country-code': 'BR', 'x-geo-country': 'BR' }))).toBeUndefined()
  })

  it.each([
    ['missing', new Headers()],
    ['empty', new Headers({ 'cf-ipcountry': ' ' })],
  ])('logs a server error when the header is %s', (_name, headers) => {
    expect(countryFromCloudflare(headers)).toBeUndefined()
    expect(console.error).toHaveBeenCalledTimes(1)
  })
})
