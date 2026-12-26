import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './+server'
import { CONTACT_MESSAGE_MAX_LENGTH } from '$lib/contact-message'
import { verifyContactToken } from '$lib/server/contact-token'
import { ProtonMailError, sendProtonMailMessage } from '$lib/server/proton-mail'
import { resetRateLimitBuckets } from '$lib/server/rate-limit'
import { resetProcessedVerifications } from '$lib/server/contact'

vi.mock('$lib/server/proton-mail', async (importOriginal) => {
  const actual = await importOriginal<typeof import('$lib/server/proton-mail')>()
  return { ...actual, sendProtonMailMessage: vi.fn() }
})

const mockSend = vi.mocked(sendProtonMailMessage)

const requestEvent = (body: unknown) =>
  ({
    request: new Request('http://localhost/api/contact/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    getClientAddress: () => '127.0.0.1',
  }) as Parameters<typeof POST>[0]

/** The token in the verification email the endpoint sent; fails the test if there is none. */
const sentVerificationToken = (): string => {
  const match = /\?token=(\S+)/.exec(mockSend.mock.calls[0][0].textPart ?? '')
  if (!match) throw new Error('verification email carries no token')
  return match[1]
}

const validBody = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  consent: true,
  termsConsent: true,
  locale: 'en-US',
}

const nativeEvent = (fields: Record<string, string>) => ({
  request: new Request('http://localhost/api/contact/submit', {
    method: 'POST',
    body: new URLSearchParams(fields),
  }),
  getClientAddress: () => '127.0.0.1',
}) as Parameters<typeof POST>[0]

describe('POST /api/contact/submit', () => {
  beforeEach(() => {
    vi.stubEnv('CONTACT_FORM_TOKEN_SECRET', 'unit-test-secret-that-is-long-enough-32-bytes')
    vi.stubEnv('PUBLIC_SITE_URL', 'https://advanceddigitalmarketingltda.com')
    resetRateLimitBuckets()
    resetProcessedVerifications()
    mockSend.mockReset()
    mockSend.mockResolvedValue({ messageId: '42' })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    resetRateLimitBuckets()
    resetProcessedVerifications()
  })

  it('sends the verification email and returns ok with the expiry window', async () => {
    const response = await POST(requestEvent(validBody))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, expiresInHours: 72 })
    expect(mockSend).toHaveBeenCalledTimes(1)
    const call = mockSend.mock.calls[0][0]
    expect(call.toEmail).toBe('ada@example.com')
    expect(call.toName).toBe('Ada Lovelace')
    expect(call.subject).toBe('Confirm your contact request — Advanced Digital Marketing')
    expect(call.htmlPart).toContain('https://advanceddigitalmarketingltda.com/contact/verify/?token=')
    expect(call.textPart).toContain('Ada Lovelace')
  })

  it('never returns the verification token to the browser', async () => {
    const response = await POST(requestEvent(validBody))
    const body = JSON.stringify(await response.json())
    expect(body).not.toContain('token')
  })

  it('accepts a native no-JavaScript form POST (urlencoded) end to end', async () => {
    // With JS off, ContactForm.svelte falls back to a native POST
    // (method=post + action=/api/contact/submit); the endpoint must accept
    // urlencoded bodies, keep the visitor's data out of the URL, send the
    // same verification email as the JSON flow, and redirect the browser back
    // to the contact page instead of showing raw JSON.
    const form = new URLSearchParams({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      consent: 'on',
      termsConsent: 'on',
      locale: 'en-US',
    })
    // The redirect() helper throws; the SvelteKit runtime turns it into the
    // 303 response, so the handler-level test asserts the thrown Redirect.
    await expect(
      POST({
        request: new Request('http://localhost/api/contact/submit', {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        }),
        getClientAddress: () => '127.0.0.1',
      } as Parameters<typeof POST>[0]),
    ).rejects.toMatchObject({ status: 303, location: '/contact/?sent=1' })
    expect(mockSend).toHaveBeenCalledTimes(1)
  })

  it('redirects a native POST with the error code instead of raw JSON', async () => {
    const form = new URLSearchParams({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      locale: 'pt-BR',
    })
    await expect(
      POST({
        request: new Request('http://localhost/api/contact/submit', {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        }),
        getClientAddress: () => '127.0.0.1',
      } as Parameters<typeof POST>[0]),
    ).rejects.toMatchObject({ status: 303, location: '/pt-br/contato/?error=consent_required' })
    expect(mockSend).not.toHaveBeenCalled()
  })

  describe.each([
    ['en-US', '/contact/'], ['pt-BR', '/pt-br/contato/'],
  ])('native selected-service recovery (%s)', (locale, route) => {
    const subject = 'Account audit & review'
    const fields = () => ({ name: validBody.name, email: validBody.email, consent: 'on', termsConsent: 'on', locale, subject })
    const location = (outcome: string) => `${route}?${outcome}&subject=Account+audit+%26+review`

    it.each([
      ['name', '', 'invalid_name'], ['email', 'invalid', 'invalid_email'],
      ['consent', undefined, 'consent_required'],
      ['termsConsent', undefined, 'terms_required'],
      ['phone', '+1 555 000 0000', 'sms_consent_required'],
    ])('preserves the subject after invalid %s without provider calls', async (field, value, code) => {
      const form: Record<string, string> = fields()
      if (value === undefined) delete form[field]
      else form[field] = value
      await expect(POST(nativeEvent(form))).rejects.toMatchObject({ status: 303, location: location(`error=${code}`) })
      expect(mockSend).not.toHaveBeenCalled()
    })

    it('preserves the subject after provider failure and logs the error', async () => {
      mockSend.mockRejectedValueOnce(new ProtonMailError('timeout', 'synthetic timeout'))
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      try {
        await expect(POST(nativeEvent(fields()))).rejects.toMatchObject({ status: 303, location: location('error=timeout') })
        expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('timeout'))
      } finally { errorSpy.mockRestore() }
    })

    it('preserves the subject on success and in the verification token', async () => {
      await expect(POST(nativeEvent(fields()))).rejects.toMatchObject({ status: 303, location: location('sent=1') })
      const { verifyContactToken } = await import('$lib/server/contact-token')
      const match = mockSend.mock.calls[0][0].textPart.match(/\?token=(\S+)/)
      expect(match).not.toBeNull()
      const result = verifyContactToken(match![1], Date.now())
      expect(result.status).toBe('verified')
      if (result.status === 'verified') expect(result.payload.subject).toBe(subject)
    })

    it.each(['x'.repeat(121), 'bad\nsubject'])('rejects an invalid subject without reflecting it or calling the provider', async (invalidSubject) => {
      await expect(POST(nativeEvent({ ...fields(), subject: invalidSubject }))).rejects.toMatchObject({ status: 303, location: `${route}?error=invalid_subject` })
      expect(mockSend).not.toHaveBeenCalled()
    })

    it('preserves the subject when the client address is unavailable', async () => {
      const event = nativeEvent(fields())
      event.getClientAddress = () => { throw new Error('no fixture address') }
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      try {
        await expect(POST(event)).rejects.toMatchObject({ status: 303, location: location('error=client_address_unavailable') })
        expect(mockSend).not.toHaveBeenCalled()
      } finally { errorSpy.mockRestore() }
    })

    it('preserves the subject when rate limited without another provider call', async () => {
      for (let index = 0; index < 10; index += 1) {
        await expect(POST(nativeEvent(fields()))).rejects.toMatchObject({ status: 303 })
      }
      mockSend.mockClear()
      await expect(POST(nativeEvent(fields()))).rejects.toMatchObject({ status: 303, location: location('error=rate_limited') })
      expect(mockSend).not.toHaveBeenCalled()
    })
  })

  it('rejects invalid names without calling Proton Mail', async () => {
    const cases = ['', '   ', 'a'.repeat(101), 'bad\nname', 'line\rbreak']
    for (const name of cases) {
      const response = await POST(requestEvent({ ...validBody, name }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'invalid_name' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('rejects invalid emails without calling Proton Mail', async () => {
    for (const email of ['', 'not-an-email', 'a@b', 'x@y.c', 'spaces in@email.com', 'a'.repeat(250) + '@example.com']) {
      const response = await POST(requestEvent({ ...validBody, email }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'invalid_email' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('requires the Terms of Service / Privacy Policy box to be exactly boolean true', async () => {
    for (const termsConsent of [undefined, false, 'yes', 'on']) {
      const response = await POST(requestEvent({ ...validBody, termsConsent }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'terms_required' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it.each([
    [{ smsMarketing: true }, 'phone_required'],
    [{ smsTransactional: true, phone: '12345' }, 'invalid_phone'],
    [{ phone: '+1 555 234 5678' }, 'sms_consent_required'],
    [{ phone: '+1 555 234 5678', smsMarketing: 'yes' }, 'invalid_sms_consent'],
  ])('rejects SMS opt-in %o with %s and sends nothing', async (fields, code) => {
    const response = await POST(requestEvent({ ...validBody, ...fields }))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: code })
    expect(mockSend).not.toHaveBeenCalled()
  })

  it.each([
    ['en-US', '(555) 234-5678', '+15552345678'],
    ['pt-BR', '(11) 91234-5678', '+5511912345678'],
  ])('stores the %s mobile number in E.164 with each SMS consent in the token', async (locale, phone, e164) => {
    const response = await POST(requestEvent({ ...validBody, locale, phone, smsMarketing: true, smsTransactional: false }))
    expect(response.status).toBe(200)
    const { verifyContactToken } = await import('$lib/server/contact-token')
    const token = sentVerificationToken()
    const result = verifyContactToken(token, Date.now())
    expect(result.status === 'verified' && result.payload.sms).toEqual({ phone: e164, marketing: true, transactional: false })
  })

  it('reads the SMS boxes from a native no-JavaScript form POST', async () => {
    const form = { ...Object.fromEntries(Object.entries(validBody).map(([k, v]) => [k, v === true ? 'on' : String(v)])), phone: '555 234 5678', smsTransactional: 'on' }
    await expect(POST(nativeEvent(form))).rejects.toMatchObject({ status: 303, location: '/contact/?sent=1' })
    const { verifyContactToken } = await import('$lib/server/contact-token')
    const token = sentVerificationToken()
    const result = verifyContactToken(token, Date.now())
    expect(result.status === 'verified' && result.payload.sms).toEqual({ phone: '+15552345678', marketing: false, transactional: true })
  })

  it('requires the opt-in consent to be exactly boolean true', async () => {
    for (const consent of [undefined, false, 'yes', 'true', 1, 'on']) {
      const response = await POST(requestEvent({ ...validBody, consent }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'consent_required' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('rejects missing or unsupported locales instead of defaulting to en-US', async () => {
    for (const locale of [undefined, 'fr-FR', '', 'EN-us', 42]) {
      const response = await POST(requestEvent({ ...validBody, locale }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'invalid_locale' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('carries an optional subject through to the verification email and token', async () => {
    const response = await POST(requestEvent({ ...validBody, subject: 'Account audit request' }))
    expect(response.status).toBe(200)
    const call = mockSend.mock.calls[0][0]
    expect(call.subject).toBe('Confirm your contact request — Advanced Digital Marketing')

    // The subject is embedded in the signed token: extract it from the email
    // link and verify it survives verification (it is what the owner
    // notification will show).
    const match = call.htmlPart?.match(/https:\/\/advanceddigitalmarketingltda\.com\/contact\/verify\/\?token=([^"<&]+)/)
    expect(match).not.toBeNull()
    const { verifyContactToken } = await import('$lib/server/contact-token')
    const token = match?.[1] ?? ''
    const result = verifyContactToken(token, Date.now())
    expect(result.status).toBe('verified')
    if (result.status === 'verified') {
      expect(result.payload.subject).toBe('Account audit request')
    }
  })

  it('rejects an out-of-range or control-character subject', async () => {
    for (const subject of ['x'.repeat(121), 'bad\nsubject']) {
      const response = await POST(requestEvent({ ...validBody, subject }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'invalid_subject' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('carries the message to the verification link, with line breaks as \\n, for JSON and native posts', async () => {
    const message = ' My site dropped.\r\nCan you look? '
    await POST(requestEvent({ ...validBody, message }))
    await expect(
      POST(nativeEvent({ name: 'Ada', email: 'ada@example.com', consent: 'on', termsConsent: 'on', locale: 'en-US', message })),
    ).rejects.toMatchObject({ status: 303, location: '/contact/?sent=1' })
    for (const [email] of mockSend.mock.calls) {
      const token = /\?token=(\S+)/.exec(String(email.textPart))?.[1] ?? ''
      const result = verifyContactToken(token)
      expect(result).toMatchObject({ status: 'verified', payload: { message: 'My site dropped.\nCan you look?' } })
    }
    expect(mockSend).toHaveBeenCalledTimes(2)
  })

  it('rejects a message over the limit, with control characters or that is not text', async () => {
    for (const message of ['x'.repeat(CONTACT_MESSAGE_MAX_LENGTH + 1), 'a\u0000b', 5]) {
      const response = await POST(requestEvent({ ...validBody, message }))
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'invalid_message' })
    }
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('rejects malformed JSON', async () => {
    const event = {
      request: new Request('http://localhost/api/contact/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{not json',
      }),
    } as Parameters<typeof POST>[0]
    const response = await POST(event)
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'invalid_json' })
  })

  it('maps Proton Mail failures to stable status codes without leaking internals', async () => {
    const cases: [ProtonMailError, number][] = [
      [new ProtonMailError('unauthorized', 'x'), 502],
      [new ProtonMailError('message_rejected', 'x'), 502],
      [new ProtonMailError('api_error', 'x'), 502],
      [new ProtonMailError('timeout', 'x'), 503],
      [new ProtonMailError('missing_credentials', 'x'), 503],
    ]
    for (const [error, status] of cases) {
      mockSend.mockRejectedValueOnce(error)
      const response = await POST(requestEvent(validBody))
      expect(response.status).toBe(status)
      const body = (await response.json()) as Record<string, unknown>
      expect(body).toEqual({ error: error.code })
      expect(JSON.stringify(body)).not.toContain(error.message)
    }
  })

  it('refuses with 503 server_misconfigured when the token secret is missing', async () => {
    vi.stubEnv('CONTACT_FORM_TOKEN_SECRET', '')
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    try {
      const response = await POST(requestEvent(validBody))
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({ error: 'server_misconfigured' })
      expect(mockSend).not.toHaveBeenCalled()
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('rejects repeated requests from the same IP with 429 after the window fills', async () => {
    for (let i = 0; i < 10; i += 1) {
      expect((await POST(requestEvent(validBody))).status).toBe(200)
    }
    expect(mockSend).toHaveBeenCalledTimes(10)

    const rejected = await POST(requestEvent(validBody))
    expect(rejected.status).toBe(429)
    expect(await rejected.json()).toEqual({ error: 'rate_limited' })
    expect(mockSend).toHaveBeenCalledTimes(10)

    // A different IP is unaffected.
    const otherIp = {
      request: new Request('http://localhost/api/contact/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validBody),
      }),
      getClientAddress: () => '10.0.0.2',
    } as Parameters<typeof POST>[0]
    expect((await POST(otherIp)).status).toBe(200)
  })

  it('fails loudly when no client IP is resolvable', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    try {
      const event = {
        request: new Request('http://localhost/api/contact/submit', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(validBody),
        }),
        getClientAddress: (): string => {
          throw new Error('adapter provides no client address')
        },
      } as Parameters<typeof POST>[0]

      const response = await POST(event)
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({ error: 'client_address_unavailable' })
      expect(mockSend).not.toHaveBeenCalled()
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining('cannot determine client IP for rate limiting'),
      )
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('re-throws unexpected errors (server logs them)', async () => {
    mockSend.mockRejectedValueOnce(new Error('boom'))
    await expect(POST(requestEvent(validBody))).rejects.toThrow('boom')
  })
})
