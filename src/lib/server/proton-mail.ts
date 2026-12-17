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

type SmtpFields = { code?: string; responseCode?: number }

/** Reads only Nodemailer's `code` and the SMTP `responseCode`: the free-text message can echo the recipient. */
function smtpFields(error: unknown): SmtpFields {
  if (typeof error !== 'object' || error === null) return {}
  const { code, responseCode } = error as { code?: unknown; responseCode?: unknown }
  return {
    code: typeof code === 'string' ? code : undefined,
    responseCode: typeof responseCode === 'number' ? responseCode : undefined,
  }
}

/** Maps a Nodemailer failure to a stable code. */
export function classifySmtpFailure(error: unknown): ProtonMailErrorCode {
  const { code, responseCode = 0 } = smtpFields(error)
  if (code === 'EAUTH' || responseCode === 535) return 'unauthorized'
  if (code === 'ETIMEDOUT') return 'timeout'
  if (code === 'EENVELOPE' || responseCode >= 500) return 'message_rejected'
  return 'api_error'
}

/** Logs a failed send by classification and SMTP code only. */
function toProtonMailError(error: unknown): ProtonMailError {
  const classified = classifySmtpFailure(error)
  const { code, responseCode } = smtpFields(error)
  const smtpCode = code === undefined ? '' : ` smtp_code=${code}`
  const smtpResponse = responseCode === undefined ? '' : ` response=${responseCode}`
  console.error(`[proton-mail] send failed: ${classified}${smtpCode}${smtpResponse}`)
  return new ProtonMailError(classified, `Proton Mail send failed: ${classified}`)
}

function openTransport({ username, token }: Credentials) {
  return createTransport({
    host: PROTON_SMTP_HOST,
    port: PROTON_SMTP_PORT,
    secure: false,
    requireTLS: true,
    auth: { user: username, pass: token },
    connectionTimeout: PROTON_SEND_TIMEOUT_MS,
    greetingTimeout: PROTON_SEND_TIMEOUT_MS,
    socketTimeout: PROTON_SEND_TIMEOUT_MS,
  })
}

function mailOptions(input: ProtonMailMessageInput, username: string) {
  return {
    from: { name: protonSenderName(), address: username },
    to: { name: input.toName, address: input.toEmail },
    subject: input.subject,
    text: input.textPart,
    ...(input.htmlPart ? { html: input.htmlPart } : {}),
    ...(input.replyToEmail ? { replyTo: input.replyToEmail } : {}),
  }
}

/** Races the send against the time budget; on expiry closes the connection and rejects with ETIMEDOUT. */
async function withinBudget<T>(send: Promise<T>, close: () => void): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      close()
      reject(Object.assign(new Error('Proton Mail send timed out'), { code: 'ETIMEDOUT' }))
    }, PROTON_SEND_TIMEOUT_MS)
  })
  try {
    return await Promise.race([send, deadline])
  } finally {
    clearTimeout(timer)
  }
}

/** Opens a connection, sends within the time budget and always closes it. */
async function deliver(credentials: Credentials, input: ProtonMailMessageInput) {
  const transport = openTransport(credentials)
  try {
    return await withinBudget(transport.sendMail(mailOptions(input, credentials.username)), () => transport.close())
  } catch (error) {
    throw toProtonMailError(error)
  } finally {
    transport.close()
  }
}

/**
 * Sends one transactional message through Proton Mail SMTP submission.
 *
 * Throws `ProtonMailError` with a machine-readable code on every failure,
 * including a send that exceeds `PROTON_SEND_TIMEOUT_MS` and a recipient the
 * server refused.
 */
export async function sendProtonMailMessage(input: ProtonMailMessageInput): Promise<ProtonMailMessageResult> {
  const info = await deliver(readCredentials(), input)
  if (info.rejected.length > 0) {
    console.error('[proton-mail] send failed: message_rejected (recipient refused)')
    throw new ProtonMailError('message_rejected', 'Proton Mail refused the recipient')
  }
  return { messageId: info.messageId || undefined }
}
