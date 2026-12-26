import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { handle } from './hooks.server'
import type { RequestEvent, ResolveOptions } from '@sveltejs/kit'

const template = readFileSync(new URL('./app.html', import.meta.url), 'utf8')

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
    const output = await transform(path, template)
    expect(output).toBe(template.replace('lang="en"', `lang="${language}"`))
  })

  it.each(['/about/', '/pt-br/sobre/'])('fails %s when the template tag no longer matches', async (path) => {
    const drifted = template.replace(' translate="no"', '')
    await expect(transform(path, drifted)).rejects.toThrow('src/app.html')
  })
})
