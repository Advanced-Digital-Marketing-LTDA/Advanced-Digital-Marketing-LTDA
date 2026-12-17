/**
 * Proton Mail client (opt-in contact form and Stripe webhook emails).
 *
 * All outbound email goes through here: Proton Mail SMTP submission at
 * `smtp.protonmail.ch:587` with STARTTLS, authenticated with a custom-domain
 * address and an SMTP token generated for it in Proton Mail settings.
 *
 * Server-only: reads `PROTON_SMTP_USERNAME` (the sending address),
 * `PROTON_SMTP_TOKEN` and `PROTON_SENDER_NAME` from the environment.
 * Credentials never leave this module, and recipient addresses never reach
 * the logs.
 */
import { createTransport } from 'nodemailer'

export const PROTON_SMTP_HOST = 'smtp.protonmail.ch'
export const PROTON_SMTP_PORT = 587
/**
 * Time budget for one send (connect, STARTTLS, auth, message). The
 * browser-side contact-form timer must stay comfortably longer than this
 * (guarded by `contact-timeouts.unit.test.ts`).
 */
export const PROTON_SEND_TIMEOUT_MS = 15_000

export type ProtonMailErrorCode = 'missing_credentials' | 'unauthorized' | 'message_rejected' | 'api_error' | 'timeout'

export class ProtonMailError extends Error {
  code: ProtonMailErrorCode

  constructor(code: ProtonMailErrorCode, message: string) {
    super(message)
    this.name = 'ProtonMailError'
    this.code = code
  }
}

export type ProtonMailMessageInput = {
  toEmail: string
  toName: string
  subject: string
  textPart: string
  /** Optional HTML body sent alongside the text part. */
  htmlPart?: string
  /** Optional Reply-To address (e.g. the verified lead's inbox for owner notifications). */
  replyToEmail?: string
}

export type ProtonMailMessageResult = {
  /** Message-ID header of the sent message. */
  messageId: string | undefined
}

type Credentials = { username: string; token: string }

function readCredentials(): Credentials {
  const username = process.env.PROTON_SMTP_USERNAME?.trim()
  const token = process.env.PROTON_SMTP_TOKEN?.trim()
  const missing = [username ? undefined : 'PROTON_SMTP_USERNAME', token ? undefined : 'PROTON_SMTP_TOKEN'].filter(
    (name): name is string => name !== undefined,
  )
  if (!username || !token) {
    throw new ProtonMailError('missing_credentials', `Proton Mail is not configured: ${missing.join(', ')} not set`)
  }
  return { username, token }
}

/** Display name for the sender; defaults to the brand. */
export function protonSenderName(): string {
  return process.env.PROTON_SENDER_NAME?.trim() || 'Advanced Digital Marketing'
}

type SmtpFailure = { code?: unknown; responseCode?: unknown }

/**
 * Maps a Nodemailer failure to a stable code. Only Nodemailer's `code` and the
 * SMTP `responseCode` are read: the free-text message can echo the recipient.
 */
export function classifySmtpFailure(error: unknown): ProtonMailErrorCode {
  const { code, responseCode } = (typeof error === 'object' && error !== null ? error : {}) as SmtpFailure
  if (code === 'EAUTH' || responseCode === 535) return 'unauthorized'
  if (code === 'ETIMEDOUT') return 'timeout'
  if (code === 'EENVELOPE' || (typeof responseCode === 'number' && responseCode >= 500)) return 'message_rejected'
  return 'api_error'
}

function logFailure(error: unknown, classified: ProtonMailErrorCode): void {
  const { code, responseCode } = (typeof error === 'object' && error !== null ? error : {}) as SmtpFailure
  const smtpCode = typeof code === 'string' ? ` smtp_code=${code}` : ''
  const smtpResponse = typeof responseCode === 'number' ? ` response=${responseCode}` : ''
  console.error(`[proton-mail] send failed: ${classified}${smtpCode}${smtpResponse}`)
}

/**
 * Sends one transactional message through Proton Mail SMTP submission.
 *
 * Throws `ProtonMailError` with a machine-readable code on every failure,
 * including a send that exceeds `PROTON_SEND_TIMEOUT_MS` and a recipient the
 * server refused.
 */
export async function sendProtonMailMessage(input: ProtonMailMessageInput): Promise<ProtonMailMessageResult> {
  const { username, token } = readCredentials()
  const transport = createTransport({
    host: PROTON_SMTP_HOST,
    port: PROTON_SMTP_PORT,
    secure: false,
    requireTLS: true,
    auth: { user: username, pass: token },
    connectionTimeout: PROTON_SEND_TIMEOUT_MS,
    greetingTimeout: PROTON_SEND_TIMEOUT_MS,
    socketTimeout: PROTON_SEND_TIMEOUT_MS,
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      transport.close()
      reject(Object.assign(new Error('Proton Mail send timed out'), { code: 'ETIMEDOUT' }))
    }, PROTON_SEND_TIMEOUT_MS)
  })
  try {
    const info = await Promise.race([
      transport.sendMail({
        from: { name: protonSenderName(), address: username },
        to: { name: input.toName, address: input.toEmail },
        subject: input.subject,
        text: input.textPart,
        ...(input.htmlPart ? { html: input.htmlPart } : {}),
        ...(input.replyToEmail ? { replyTo: input.replyToEmail } : {}),
      }),
      deadline,
    ])
    if (info.rejected.length > 0) {
      console.error('[proton-mail] send failed: message_rejected (recipient refused)')
      throw new ProtonMailError('message_rejected', 'Proton Mail refused the recipient')
    }
    return { messageId: info.messageId || undefined }
  } catch (error) {
    if (error instanceof ProtonMailError) throw error
    const classified = classifySmtpFailure(error)
    logFailure(error, classified)
    throw new ProtonMailError(classified, `Proton Mail send failed: ${classified}`)
  } finally {
    clearTimeout(timer)
    transport.close()
  }
}
