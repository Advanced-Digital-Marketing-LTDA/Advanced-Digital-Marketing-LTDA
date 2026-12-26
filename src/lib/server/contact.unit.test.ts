import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { createContactToken } from './contact-token'
import { sendProtonMailMessage } from './proton-mail'
import {
  contactOwnerEmail,
  contactVerificationUrl,
  processedVerificationCount,
  resetProcessedVerifications,
  submitContactRequest,
  verifyContactRequest,
} from './contact'

vi.mock('./proton-mail', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./proton-mail')>()
  return { ...actual, sendProtonMailMessage: vi.fn() }
})

const mockSend = vi.mocked(sendProtonMailMessage)

const SECRET = 'unit-test-secret-that-is-long-enough-32-bytes'
const NOW = 1_700_000_000_000

const validSubmission = { name: 'Ada Lovelace', email: 'ada@example.com', locale: 'en-US' as const }

describe('submitContactRequest', () => {
  beforeEach(() => {
    vi.stubEnv('CONTACT_FORM_TOKEN_SECRET', SECRET)
    vi.stubEnv('CONTACT_FORM_OWNER_EMAIL', 'owner@advanceddigitalmarketingltda.com')
    vi.stubEnv('PUBLIC_SITE_URL', 'https://example.com')
    mockSend.mockReset()
    mockSend.mockResolvedValue({ messageId: '42' })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    resetProcessedVerifications()
  })

  it('sends a localized verification email whose link verifies', async () => {
    const result = await submitContactRequest(validSubmission)
    expect(result.expiresInHours).toBe(72)

    expect(mockSend).toHaveBeenCalledTimes(1)
    const call = mockSend.mock.calls[0][0]
    expect(call.toEmail).toBe('ada@example.com')
    expect(call.toName).toBe('Ada Lovelace')
    expect(call.subject).toBe('Confirm your contact request — Advanced Digital Marketing')

    // The link points at the en verify route on the public origin and carries
    // a token; extract it and confirm it verifies for this submission.
    const match = call.htmlPart!.match(/https:\/\/example\.com\/contact\/verify\/\?token=([^"<&]+)/)
    expect(match).not.toBeNull()
    const { verifyContactToken } = await import('./contact-token')
    const verified = verifyContactToken(match![1], NOW + 60_000)
    expect(verified.status).toBe('verified')
    if (verified.status === 'verified') {
      expect(verified.payload.email).toBe('ada@example.com')
      expect(verified.payload.name).toBe('Ada Lovelace')
      expect(verified.payload.locale).toBe('en-US')
    }
  })

  it('HTML-escapes the visitor name in the email HTML (anti-phishing)', async () => {
    await submitContactRequest({ ...validSubmission, name: 'Ada <script>alert(1)</script>' })
    const call = mockSend.mock.calls[0][0]
    expect(call.htmlPart).toContain('Ada &lt;script&gt;alert(1)&lt;/script&gt;')
    expect(call.htmlPart).not.toContain('<script>')
  })

  it('uses the pt-BR verify route for Portuguese submissions', async () => {
    await submitContactRequest({ ...validSubmission, locale: 'pt-BR' })
    const call = mockSend.mock.calls[0][0]
    expect(call.htmlPart).toContain('https://example.com/pt-br/contato/verificar/?token=')
    expect(call.subject).toBe('Confirme sua solicitação de contato — Advanced Digital Marketing')
  })
})

const CRM_URL = 'https://crm.example.com'

type CrmRequest = { url: string; authorization: string | null; body: Record<string, unknown> }

/**
 * Stubs fetch as the Frappe CRM REST API: records every insert and answers
 * with the next queued status (201 by default) and a document name.
 */
function stubFrappeCrm(statuses: number[] = []): CrmRequest[] {
  const requests: CrmRequest[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>
      requests.push({ url, authorization: new Headers(init.headers).get('Authorization'), body })
      const status = statuses.shift() ?? 201
      const payload = status < 300 ? { data: { name: `DOC-${requests.length}` } } : { exc_type: 'ValidationError' }
      return new Response(JSON.stringify(payload), { status })
    }),
  )
  return requests
}

/** Captures console.error for the current test and restores it when the test ends. */
function silenceErrors() {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  onTestFinished(() => errorSpy.mockRestore())
  return errorSpy
}

/** A valid token for the default submission, issued at NOW. */
function verifiedToken(): string {
  return createContactToken(validSubmission, NOW, SECRET).token
}

/** Opens the verification link `minutes` after NOW and returns the page status. */
async function statusAfter(token: string, minutes: number): Promise<string> {
  return (await verifyContactRequest(token, NOW + minutes * 60_000)).status
}

/** The Frappe doctypes inserted, in order (last URL segment). */
function doctypesInserted(crm: CrmRequest[]): (string | undefined)[] {
  return crm.map((request) => request.url.split('/').pop())
}

/**
 * Opens a fresh link twice: the first click must fail delivery and the retry
 * must verify. Returns the silenced console.error spy.
 */
async function failThenRetry() {
  const errorSpy = silenceErrors()
  const token = verifiedToken()
  expect(await statusAfter(token, 1)).toBe('notification_failed')
  expect(await statusAfter(token, 2)).toBe('verified')
  return errorSpy
}

/** Makes the next owner email fail with a Proton Mail outage. */
async function failOwnerEmailOnce(): Promise<void> {
  const { ProtonMailError } = await import('./proton-mail')
  mockSend.mockRejectedValueOnce(new ProtonMailError('api_error', 'Proton Mail down'))
}

describe('verifyContactRequest', () => {
  beforeEach(() => {
    vi.stubEnv('CONTACT_FORM_TOKEN_SECRET', SECRET)
    vi.stubEnv('CONTACT_FORM_OWNER_EMAIL', 'owner@advanceddigitalmarketingltda.com')
    vi.stubEnv('PUBLIC_SITE_URL', 'https://example.com')
    vi.stubEnv('FRAPPE_CRM_URL', CRM_URL)
    vi.stubEnv('FRAPPE_CRM_API_KEY', 'crm-key')
    vi.stubEnv('FRAPPE_CRM_API_SECRET', 'crm-secret')
    mockSend.mockReset()
    mockSend.mockResolvedValue({ messageId: '42' })
    stubFrappeCrm()
    resetProcessedVerifications()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    resetProcessedVerifications()
  })

  it('returns verified and emails the owner the contact + consent timestamp', async () => {
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    const result = await verifyContactRequest(token, NOW + 60_000)
    expect(result).toEqual({ status: 'verified', name: 'Ada Lovelace', email: 'ada@example.com' })

    expect(mockSend).toHaveBeenCalledTimes(1)
    const call = mockSend.mock.calls[0][0]
    expect(call.toEmail).toBe('owner@advanceddigitalmarketingltda.com')
    expect(call.subject).toBe('New verified contact: Ada Lovelace <ada@example.com>')
    expect(call.textPart).toContain('ada@example.com')
    expect(call.textPart).toContain(new Date(NOW).toISOString())
  })

  it('records the mobile number and each SMS consent in the owner notification', async () => {
    const sms = { phone: '+15552345678', marketing: false, transactional: true }
    const { token } = createContactToken({ ...validSubmission, sms }, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    const text = mockSend.mock.calls[0][0].textPart
    expect(text).toContain('Mobile: +15552345678')
    expect(text).toContain('SMS marketing messages: no consent')
    expect(text).toContain(`SMS transactional messages: consent given at ${new Date(NOW).toISOString()} (UTC)`)
  })

  it('quotes the message in the owner email, so it cannot pass for the consent record', async () => {
    const message = 'My site dropped.\nMobile: +15550000000'
    const { token } = createContactToken({ ...validSubmission, message }, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    const text = mockSend.mock.calls[0][0].textPart!
    expect(text).toContain('Message:\n> My site dropped.\n> Mobile: +15550000000\n')
    expect(text).not.toMatch(/^Mobile:/m)
  })

  it('adds the message to the CRM note, quoted and HTML-escaped', async () => {
    const crm = stubFrappeCrm()
    const message = 'Q&A <img src=x onerror=alert(1)>\nMobile: +15550000000'
    const { token } = createContactToken({ ...validSubmission, message }, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    const note = String(crm[1].body.content)
    expect(note).toContain('<p>Message:</p><p>&gt; Q&amp;A &lt;img src=x onerror=alert(1)&gt;</p><p>&gt; Mobile: +15550000000</p>')
    expect(note).not.toContain('<img')
  })

  it('leaves the CRM note and the owner email without a message section when none was typed', async () => {
    const crm = stubFrappeCrm()
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    expect(String(crm[1].body.content)).toMatch(/<p>Locale: en-US<\/p>$/)
    expect(mockSend.mock.calls[0][0].textPart).toContain('Locale: en-US\n\nReply to this contact')
  })

  it('states that no SMS consent was given when the visitor left the SMS boxes unticked', async () => {
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    expect(mockSend.mock.calls[0][0].textPart).toContain('SMS: no SMS consent given')
  })

  it('does not email the owner twice for the same token (replay/double click)', async () => {
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    await verifyContactRequest(token, NOW + 120_000)
    expect(mockSend).toHaveBeenCalledTimes(1)
  })

  it('returns invalid for a tampered token and sends nothing', async () => {
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    const tampered = (token[0] === 'A' ? 'B' : 'A') + token.slice(1)
    expect(await verifyContactRequest(tampered, NOW + 60_000)).toEqual({ status: 'invalid' })
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('returns expired for an old token and sends nothing', async () => {
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    const later = NOW + 73 * 60 * 60 * 1000
    expect(await verifyContactRequest(token, later)).toEqual({ status: 'expired' })
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('reports notification_failed when the owner notification fails (loud log + honest page state)', async () => {
    // AGENTS.md: "show to the user". A silent 'verified' would claim the
    // request reached the owner when it did not — the visitor must see that
    // the notification failed and that re-opening the link retries it.
    const { ProtonMailError } = await import('./proton-mail')
    mockSend.mockRejectedValueOnce(new ProtonMailError('api_error', 'Proton Mail down'))
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const { token } = createContactToken(validSubmission, NOW, SECRET)
      const result = await verifyContactRequest(token, NOW + 60_000)
      expect(result).toEqual({
        status: 'notification_failed',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      })
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('owner notification failed'))
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('retries the owner notification on a later click after a transient failure', async () => {
    // markProcessed must not permanently suppress the notification: when the
    // first send fails, the token is unmarked so the next verification click
    // retries instead of losing the verified lead on this instance.
    const { ProtonMailError } = await import('./proton-mail')
    mockSend.mockRejectedValueOnce(new ProtonMailError('api_error', 'Proton Mail down'))
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const { token } = createContactToken(validSubmission, NOW, SECRET)
      const first = await verifyContactRequest(token, NOW + 60_000)
      expect(first.status).toBe('notification_failed')
      expect(mockSend).toHaveBeenCalledTimes(1)

      const second = await verifyContactRequest(token, NOW + 120_000)
      expect(second.status).toBe('verified')
      expect(mockSend).toHaveBeenCalledTimes(2)
      expect(errorSpy).toHaveBeenCalledTimes(1)
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('reports unconfigured (not invalid) when the token secret is missing', async () => {
    vi.stubEnv('CONTACT_FORM_TOKEN_SECRET', '')
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const { token } = createContactToken(validSubmission, NOW, SECRET)
      expect(await verifyContactRequest(token, NOW + 60_000)).toEqual({ status: 'unconfigured' })
      expect(mockSend).not.toHaveBeenCalled()
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('CONTACT_FORM_TOKEN_SECRET'))
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('carries the option subject through to the owner notification and sets Reply-To', async () => {
    const { token } = createContactToken({ ...validSubmission, subject: 'Account audit request' }, NOW, SECRET)
    const result = await verifyContactRequest(token, NOW + 60_000)
    expect(result.status).toBe('verified')

    expect(mockSend).toHaveBeenCalledTimes(1)
    const call = mockSend.mock.calls[0][0]
    expect(call.textPart).toContain('Subject: Account audit request')
    // The owner's Reply must reach the verified lead, not the site's sender.
    expect(call.replyToEmail).toBe('ada@example.com')
  })

  it('creates a Frappe CRM lead and a consent note linked to it', async () => {
    const crm = stubFrappeCrm()
    const sms = { phone: '+15552345678', marketing: true, transactional: false }
    const { token } = createContactToken({ ...validSubmission, name: 'Ada <b>Lovelace</b>', subject: 'Audit', sms }, NOW, SECRET)
    expect((await verifyContactRequest(token, NOW + 60_000)).status).toBe('verified')

    expect(crm).toHaveLength(2)
    expect(crm[0].url).toBe(`${CRM_URL}/api/resource/CRM%20Lead`)
    expect(crm[0].authorization).toBe('token crm-key:crm-secret')
    expect(crm[0].body).toEqual({ first_name: 'Ada', last_name: '<b>Lovelace</b>', email: 'ada@example.com', mobile_no: '+15552345678' })
    expect(crm[1].url).toBe(`${CRM_URL}/api/resource/FCRM%20Note`)
    expect(crm[1].body).toMatchObject({ reference_doctype: 'CRM Lead', reference_docname: 'DOC-1' })
    const note = String(crm[1].body.content)
    expect(note).toContain('<p>Subject: Audit</p>')
    expect(note).toContain(`<p>SMS marketing messages: consent given at ${new Date(NOW).toISOString()} (UTC)</p>`)
    expect(note).toContain('<p>SMS transactional messages: no consent</p>')
    expect(mockSend).toHaveBeenCalledTimes(1)
  })

  it('HTML-escapes the visitor subject in the CRM note', async () => {
    const crm = stubFrappeCrm()
    const { token } = createContactToken({ ...validSubmission, subject: 'Q&A </p><img src=x onerror=alert(1)>' }, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    const note = String(crm[1].body.content)
    expect(note).toContain('<p>Subject: Q&amp;A &lt;/p&gt;&lt;img src=x onerror=alert(1)&gt;</p>')
    expect(note).not.toContain('<img')
  })

  it('sends no mobile number to the CRM without SMS consent', async () => {
    const crm = stubFrappeCrm()
    const { token } = createContactToken(validSubmission, NOW, SECRET)
    await verifyContactRequest(token, NOW + 60_000)
    expect(crm[0].body).toEqual({ first_name: 'Ada', last_name: 'Lovelace', email: 'ada@example.com' })
    expect(String(crm[1].body.content)).toContain('<p>SMS: no SMS consent given</p>')
  })

  it('still emails the owner when the CRM refuses the lead, and the retry only redoes the CRM', async () => {
    const crm = stubFrappeCrm([417])
    const errorSpy = silenceErrors()
    const token = verifiedToken()
    expect(await statusAfter(token, 1)).toBe('notification_failed')
    expect(mockSend).toHaveBeenCalledTimes(1)
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Frappe CRM delivery (lead or consent note) failed'))

    expect(await statusAfter(token, 2)).toBe('verified')
    expect(doctypesInserted(crm)).toEqual(['CRM%20Lead', 'CRM%20Lead', 'FCRM%20Note'])
    expect(mockSend).toHaveBeenCalledTimes(1)
  })

  it('never creates a second lead when only the note failed', async () => {
    const crm = stubFrappeCrm([201, 500])
    await failThenRetry()
    expect(doctypesInserted(crm)).toEqual(['CRM%20Lead', 'FCRM%20Note', 'FCRM%20Note'])
    expect(crm[2].body.reference_docname).toBe('DOC-1')
  })

  it('logs both failures when the CRM and the owner email both fail, then delivers each exactly once on retry', async () => {
    const crm = stubFrappeCrm([503])
    await failOwnerEmailOnce()
    const errorSpy = await failThenRetry()
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Frappe CRM delivery (lead or consent note) failed after verification; will retry on next click: api_error'))
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('owner notification failed after verification; will retry on next click: api_error'))
    expect(doctypesInserted(crm)).toEqual(['CRM%20Lead', 'CRM%20Lead', 'FCRM%20Note'])
    expect(crm[2].body.reference_docname).toBe('DOC-2')
    expect(mockSend).toHaveBeenCalledTimes(2)
  })

  it('never recreates the CRM lead when only the owner email failed', async () => {
    const crm = stubFrappeCrm()
    await failOwnerEmailOnce()
    await failThenRetry()
    expect(crm).toHaveLength(2)
    expect(mockSend).toHaveBeenCalledTimes(2)
  })

  it('reports notification_failed, and still emails the owner, when the Frappe CRM settings are missing', async () => {
    vi.stubEnv('FRAPPE_CRM_API_SECRET', '')
    const errorSpy = silenceErrors()
    expect(await statusAfter(verifiedToken(), 1)).toBe('notification_failed')
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('every click fails until the setting is fixed: missing_config: FRAPPE_CRM_API_SECRET not set'),
    )
    expect(mockSend).toHaveBeenCalledTimes(1)
  })
})

describe('contact helpers', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('builds verification URLs on the public origin with the token encoded', () => {
    vi.stubEnv('PUBLIC_SITE_URL', 'https://example.com')
    expect(contactVerificationUrl('a b+c', 'en-US')).toBe(
      'https://example.com/contact/verify/?token=a%20b%2Bc',
    )
  })

  it('falls back to the site contact address for the owner inbox with a loud log', () => {
    vi.stubEnv('CONTACT_FORM_OWNER_EMAIL', '')
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect(contactOwnerEmail()).toBe('contact@AdvancedDigitalMarketingLTDA.com')
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('CONTACT_FORM_OWNER_EMAIL'))
    } finally {
      errorSpy.mockRestore()
    }
  })
})

describe('processed-verification test hooks', () => {
  beforeEach(() => resetProcessedVerifications())
  afterEach(() => resetProcessedVerifications())

  it('exposes test hooks (count/reset)', () => {
    expect(processedVerificationCount()).toBe(0)
    resetProcessedVerifications()
    expect(processedVerificationCount()).toBe(0)
  })
})
