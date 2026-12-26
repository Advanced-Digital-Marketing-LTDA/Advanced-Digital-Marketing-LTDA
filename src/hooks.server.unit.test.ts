import { describe, expect, it, vi } from 'vitest'
import { handle } from './hooks.server'
import type { RequestEvent, ResolveOptions } from '@sveltejs/kit'

async function transform(path: string, html: string): Promise<string | undefined> {
  const url = new URL(path, 'https://example.test')
  const event = {
    url,
    request: new Request(url),
    cookies: { get: () => undefined, set: vi.fn(), delete: vi.fn() },
  } as unknown as RequestEvent
  let output: string | undefined
  await handle({
    event,
    resolve: async (_event, options?: ResolveOptions) => {
      output = await options?.transformPageChunk?.({ html, done: true })
      return new Response(output)
    },
  })
  return output
}

describe('document language', () => {
  it.each([
    ['/about/', 'en'],
    ['/pt-br/', 'pt-BR'],
    ['/pt-br/sobre/', 'pt-BR'],
  ])('renders %s in %s', async (path, language) => {
    expect(await transform(path, '<html lang="en" translate="no"><p>body</p>')).toBe(`<html lang="${language}" translate="no"><p>body</p>`)
  })

  it.each(['/about/', '/pt-br/sobre/'])('fails %s when the template tag no longer matches', async (path) => {
    await expect(transform(path, '<html lang="en">')).rejects.toThrow('src/app.html')
  })
})
