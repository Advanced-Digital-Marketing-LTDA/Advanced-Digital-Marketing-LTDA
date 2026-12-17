import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTransport } from 'nodemailer'
import { PROTON_SEND_TIMEOUT_MS, ProtonMailError, sendProtonMailMessage } from './proton-mail'

vi.mock('nodemailer', () => ({ createTransport: vi.fn() }))

const sendMail = vi.fn()
const close = vi.fn()
const mockCreateTransport = vi.mocked(createTransport)

const message = {
  toEmail: 'visitor@example.com',
  toName: 'Ada Lovelace',
  subject: 'Confirm your email',
  textPart: 'text body',
}

async function failureOf(promise: Promise<unknown>): Promise<ProtonMailError> {
  const error = await promise.then(
    () => undefined,
    (caught: unknown) => caught,
  )
  if (!(error instanceof ProtonMailError)) throw new Error(`expected ProtonMailError, got ${String(error)}`)
  return error
}

describe('sendProtonMailMessage', () => {
  beforeEach(() => {
    vi.stubEnv('PROTON_SMTP_USERNAME', 'contact@advanceddigitalmarketingltda.com')
    vi.stubEnv('PROTON_SMTP_TOKEN', 'synthetic-smtp-token')
    vi.stubEnv('PROTON_SENDER_NAME', '')
    sendMail.mockReset()
    close.mockReset()
    sendMail.mockResolvedValue({ messageId: '<m1@proton>', accepted: [message.toEmail], rejected: [] })
    mockCreateTransport.mockReset()
    mockCreateTransport.mockReturnValue({ sendMail, close } as unknown as ReturnType<typeof createTransport>)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it.each([
    ['PROTON_SMTP_USERNAME', ['PROTON_SMTP_USERNAME']],
    ['PROTON_SMTP_TOKEN', ['PROTON_SMTP_TOKEN']],
    ['both', ['PROTON_SMTP_USERNAME', 'PROTON_SMTP_TOKEN']],
  ])('refuses with missing_credentials naming the unset setting (%s) and opens no connection', async (_label, unset) => {
    for (const name of unset) vi.stubEnv(name, '  ')
    const error = await failureOf(sendProtonMailMessage(message))
    expect(error.code).toBe('missing_credentials')
    expect(error.message).toBe(`Proton Mail is not configured: ${unset.join(', ')} not set`)
    expect(mockCreateTransport).not.toHaveBeenCalled()
  })

  it('submits through smtp.protonmail.ch:587 with STARTTLS and the token as the password', async () => {
    const result = await sendProtonMailMessage({ ...message, htmlPart: '<p>html</p>', replyToEmail: 'lead@example.com' })
    expect(result).toEqual({ messageId: '<m1@proton>' })
    expect(mockCreateTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'smtp.protonmail.ch',
        port: 587,
        secure: false,
        requireTLS: true,
        auth: { user: 'contact@advanceddigitalmarketingltda.com', pass: 'synthetic-smtp-token' },
      }),
    )
    expect(sendMail).toHaveBeenCalledWith({
      from: { name: 'Advanced Digital Marketing', address: 'contact@advanceddigitalmarketingltda.com' },
      to: { name: 'Ada Lovelace', address: 'visitor@example.com' },
      subject: 'Confirm your email',
      text: 'text body',
      html: '<p>html</p>',
      replyTo: 'lead@example.com',
    })
    expect(close).toHaveBeenCalled()
  })

  it('omits html and replyTo when not given and uses PROTON_SENDER_NAME when set', async () => {
    vi.stubEnv('PROTON_SENDER_NAME', 'ADM Team')
    await sendProtonMailMessage(message)
    const sent = sendMail.mock.calls[0][0] as Record<string, unknown>
    expect(sent.from).toEqual({ name: 'ADM Team', address: 'contact@advanceddigitalmarketingltda.com' })
    expect(sent).not.toHaveProperty('html')
    expect(sent).not.toHaveProperty('replyTo')
  })

  it.each([
    [{ code: 'EAUTH', responseCode: 535 }, 'unauthorized'],
    [{ responseCode: 535 }, 'unauthorized'],
    [{ code: 'ETIMEDOUT' }, 'timeout'],
    [{ code: 'EENVELOPE', responseCode: 550 }, 'message_rejected'],
    [{ code: 'EMESSAGE', responseCode: 554 }, 'message_rejected'],
    [{ code: 'EMESSAGE', responseCode: 451 }, 'api_error'],
    [{ code: 'ECONNECTION' }, 'api_error'],
    [{ code: 'ETLS' }, 'api_error'],
  ])('maps SMTP failure %o to %s', async (fields, expected) => {
    sendMail.mockRejectedValueOnce(Object.assign(new Error('failure for visitor@example.com'), fields))
    const error = await failureOf(sendProtonMailMessage(message))
    expect(error.code).toBe(expected)
    expect(close).toHaveBeenCalled()
  })

  it('never logs the recipient address from an SMTP error', async () => {
    const log = vi.mocked(console.error)
    sendMail.mockRejectedValueOnce(Object.assign(new Error('550 5.1.1 <visitor@example.com> unknown'), { code: 'EENVELOPE', responseCode: 550 }))
    await failureOf(sendProtonMailMessage(message))
    const logged = log.mock.calls.flat().map(String).join('\n')
    expect(logged).toContain('message_rejected smtp_code=EENVELOPE response=550')
    expect(logged).not.toContain('visitor@example.com')
  })

  it('fails with message_rejected when the server refuses the recipient', async () => {
    sendMail.mockResolvedValueOnce({ messageId: '<m2@proton>', accepted: [], rejected: [message.toEmail] })
    const error = await failureOf(sendProtonMailMessage(message))
    expect(error.code).toBe('message_rejected')
  })

  it('fails with timeout and closes the connection when the send exceeds the budget', async () => {
    vi.useFakeTimers()
    sendMail.mockReturnValueOnce(new Promise(() => {}))
    const pending = failureOf(sendProtonMailMessage(message))
    await vi.advanceTimersByTimeAsync(PROTON_SEND_TIMEOUT_MS - 1)
    expect(close).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect((await pending).code).toBe('timeout')
    expect(close).toHaveBeenCalled()
  })
})
