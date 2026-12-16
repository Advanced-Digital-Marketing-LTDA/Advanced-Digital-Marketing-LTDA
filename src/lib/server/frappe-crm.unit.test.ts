import fc from 'fast-check'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFrappeLead, FrappeCrmError, splitName } from './frappe-crm'

const lead = { name: 'Ada Lovelace', email: 'ada@example.com' }

function respond(status: number, body: unknown): void {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })))
}

async function errorCodeOf(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  )
  if (!(error instanceof FrappeCrmError)) throw new Error('expected a FrappeCrmError')
  return error.code
}

describe('createFrappeLead', () => {
  beforeEach(() => {
    vi.stubEnv('FRAPPE_CRM_URL', 'https://crm.example.com/')
    vi.stubEnv('FRAPPE_CRM_API_KEY', 'key')
    vi.stubEnv('FRAPPE_CRM_API_SECRET', 'secret')
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('returns the created document name', async () => {
    respond(200, { data: { name: 'CRM-LEAD-2026-00001' } })
    await expect(createFrappeLead(lead)).resolves.toBe('CRM-LEAD-2026-00001')
  })

  it.each([
    [401, 'unauthorized'],
    [403, 'unauthorized'],
    [417, 'rejected'],
    [409, 'rejected'],
    [500, 'api_error'],
    [502, 'api_error'],
  ])('classifies HTTP %i as %s', async (status, code) => {
    respond(status, { exc_type: 'ValidationError' })
    expect(await errorCodeOf(createFrappeLead(lead))).toBe(code)
  })

  it('logs only the exception class, never the response body', async () => {
    respond(417, { exc_type: 'ValidationError', exception: 'ada@example.com is invalid' })
    await errorCodeOf(createFrappeLead(lead))
    const logged = vi.mocked(console.error).mock.calls.flat().join(' ')
    expect(logged).toContain('exc_type=ValidationError')
    expect(logged).not.toContain('ada@example.com')
  })

  it.each([
    ['malformed JSON', 'not json'],
    ['no document name', { data: {} }],
    ['an empty document name', { data: { name: '' } }],
  ])('rejects a success response with %s', async (_label, body) => {
    respond(200, body)
    expect(await errorCodeOf(createFrappeLead(lead))).toBe('invalid_response')
  })

  it('reports a timeout separately from other transport failures', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new DOMException('timed out', 'TimeoutError'))))
    expect(await errorCodeOf(createFrappeLead(lead))).toBe('timeout')
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('fetch failed'))))
    expect(await errorCodeOf(createFrappeLead(lead))).toBe('api_error')
  })

  it.each([
    ['FRAPPE_CRM_URL', ''],
    ['FRAPPE_CRM_API_KEY', ''],
    ['FRAPPE_CRM_API_SECRET', ''],
    ['FRAPPE_CRM_URL', 'http://crm.example.com'],
    ['FRAPPE_CRM_URL', 'not a url'],
  ])('refuses to send when %s is %j', async (name, value) => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    vi.stubEnv(name, value)
    expect(await errorCodeOf(createFrappeLead(lead))).toBe('missing_config')
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('splitName', () => {
  it.each([
    ['Ada', { first_name: 'Ada' }],
    ['Ada Lovelace', { first_name: 'Ada', last_name: 'Lovelace' }],
    ['  Ada King Lovelace ', { first_name: 'Ada', last_name: 'King Lovelace' }],
  ])('splits %j', (input, expected) => {
    expect(splitName(input)).toEqual(expected)
  })

  it('keeps every word of the name, in order', () => {
    const word = fc.stringMatching(/^[A-Za-zÀ-ÿ'-]{1,12}$/)
    fc.assert(
      fc.property(fc.array(word, { minLength: 1, maxLength: 5 }), (words) => {
        const { first_name, last_name } = splitName(words.join(' '))
        expect(first_name).toBe(words[0])
        expect(last_name).toBe(words.length > 1 ? words.slice(1).join(' ') : undefined)
      }),
    )
  })
})
