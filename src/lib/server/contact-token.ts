/**
 * Stateless verification tokens for the opt-in contact form.
 *
 * Double opt-in needs a link the visitor can click from their inbox; the link
 * carries a token that proves the submission was real and recent. This repo
 * has no local database (Stripe / Proton Mail are the systems of record),
 * so the token is self-contained: a versioned JSON payload (email, name,
 * locale, issued-at, expiry, optional subject) signed with an HMAC-SHA256
 * over the exact encoded payload bytes, using a server-only secret from the
 * environment.
 *
 * Security properties:
 *  - Unforgeable: the signature is keyed by `CONTACT_FORM_TOKEN_SECRET`, which
 *    never leaves the server. Verification recomputes the MAC and compares
 *    with a timing-safe comparison.
 *  - Expiring: `CONTACT_TOKEN_TTL_SECONDS` (72h) bounds how long a link stays
 *    valid, so a leaked link cannot be used forever.
 *  - Tamper-evident: any edit to the payload breaks the MAC, and the version
 *    field lets the format evolve without silently accepting old shapes.
 *
 * Payload format (versioned array): `[version, email, name, locale, issuedAt,
 * expiresAt, subject, phone, smsMarketing, smsTransactional, message]`. Version
 * 1 (six fields, no subject), version 2 (seven fields, no SMS opt-in) and
 * version 3 (ten fields, no message) are still accepted so verification links
 * sent before a newer format keep working for their full 72-hour lifetime; new
 * tokens are always version 4.
 *
 * The secret is read from the environment at call time (injectable for
 * tests). A missing secret fails loudly with a typed error — never a silent
 * fallback (AGENTS.md).
 */
import { createHmac, timingSafeEqual } from 'node:crypto'
import type { Locale } from '$lib/locale'
import { CONTACT_MESSAGE_MAX_LENGTH } from '$lib/contact-message'
import { containsControlCharacter } from './text.ts'

export const CONTACT_TOKEN_VERSION = 4
export const CONTACT_TOKEN_TTL_SECONDS = 72 * 60 * 60

/** Optional subject carried from the CTA that opened the form (v2+). */
export const CONTACT_TOKEN_SUBJECT_MAX_LENGTH = 120

/** Token-format failure modes. */
export type ContactTokenErrorCode = 'missing_secret' | 'malformed_token'

export class ContactTokenError extends Error {
  code: ContactTokenErrorCode

  constructor(code: ContactTokenErrorCode, message: string) {
    super(message)
    this.name = 'ContactTokenError'
    this.code = code
  }
}

/** Data embedded in a signed token. */
export type ContactTokenPayload = {
  email: string
  name: string
  locale: Locale
  issuedAt: number
  expiresAt: number
  /** Free-text subject carried from the originating CTA (v2+), when present. */
  subject?: string
  /** SMS opt-in (v3+): the E.164 mobile number and the two separate consents. */
  sms?: ContactSmsOptIn
  /** What the visitor wrote in the message box (v4+), when anything. */
  message?: string
}

/** SMS opt-in recorded with a contact request: a number and at least one consent. */
export type ContactSmsOptIn = {
  phone: string
  marketing: boolean
  transactional: boolean
}

export type ContactTokenResult =
  | { status: 'verified'; payload: ContactTokenPayload }
  | { status: 'expired' }
  | { status: 'invalid' }
  /** The server is misconfigured (`CONTACT_FORM_TOKEN_SECRET` missing), so no
   *  token can be verified — a truthful state for the page, never 'invalid'. */
  | { status: 'unconfigured' }

/** Server-only signing secret; undefined means the form is not configured. */
export function readContactTokenSecret(): string | undefined {
  const secret = process.env.CONTACT_FORM_TOKEN_SECRET?.trim()
  return secret || undefined
}

/** base64url (RFC 4648 §5) without padding — URL- and email-safe. */
function base64urlEncode(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url')
}

function base64urlDecode(value: string): string | undefined {
  // Reject anything base64url cannot express (whitespace, '+', '/', padding).
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return undefined
  try {
    return Buffer.from(value, 'base64url').toString('utf8')
  } catch {
    return undefined
  }
}

function sign(secret: string, encodedPayload: string): string {
  return createHmac('sha256', secret).update(encodedPayload).digest('hex')
}

// Full-length, even-length hex only: Buffer.from(value, 'hex') silently stops
// at the first invalid character, so a valid signature with junk appended
// would otherwise compare equal. Rejecting non-canonical signatures keeps the
// token format strict (one token string per payload+MAC).
const HEX_SIGNATURE_RE = /^(?:[0-9a-f]{2})+$/

function safeEqualHex(a: string, b: string): boolean {
  if (!HEX_SIGNATURE_RE.test(a) || !HEX_SIGNATURE_RE.test(b)) return false
  const left = Buffer.from(a, 'hex')
  const right = Buffer.from(b, 'hex')
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= maxLength
}

function isLocale(value: unknown): value is Locale {
  return value === 'en-US' || value === 'pt-BR'
}

function isEpochSeconds(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value)
}

/** Optional subject: absent, empty, or a short control-character-free string. */
function isOptionalSubject(value: unknown): value is string | undefined {
  if (value === undefined || value === '') return true
  return (
    typeof value === 'string' &&
    value.length <= CONTACT_TOKEN_SUBJECT_MAX_LENGTH &&
    !containsControlCharacter(value)
  )
}

/** Message text within the limit; line breaks and tabs are its only control characters. */
export function isValidMessage(value: string): boolean {
  return value.length <= CONTACT_MESSAGE_MAX_LENGTH && !containsControlCharacter(value.replace(/[\n\t]/g, ''))
}

const E164_RE = /^\+[1-9]\d{7,14}$/

/** SMS fields (v3+): no number and no consent, or an E.164 number with at least one consent. */
function isSmsFields(parts: unknown[]): boolean {
  const [, , , , , , , phone, marketing, transactional] = parts
  if (typeof marketing !== 'boolean' || typeof transactional !== 'boolean') return false
  if (phone === '') return !marketing && !transactional
  return typeof phone === 'string' && E164_RE.test(phone) && (marketing || transactional)
}

/**
 * Parses the JSON text into an array, or undefined when it is not an array at
 * all — kept separate so `parsePayload`'s cyclomatic complexity stays low.
 */
function parseJsonArray(value: string): unknown[] | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    return undefined
  }
  return Array.isArray(parsed) ? parsed : undefined
}

/** Field count of each accepted payload version. */
const PAYLOAD_LENGTH: Readonly<Record<number, number>> = { 1: 6, 2: 7, 3: 10, 4: 11 }

type PayloadParts = [number, string, string, Locale, number, number, string?, string?, boolean?, boolean?, string?]

/**
 * Shape-guards one token payload array. Version 1 is the six-field legacy
 * format (no subject); version 2 adds the seventh subject field; version 3
 * adds the phone number and the two SMS consents; version 4 adds the message.
 */
function isContactTokenPayload(parts: unknown[]): parts is PayloadParts {
  const [version] = parts
  return (
    typeof version === 'number' &&
    PAYLOAD_LENGTH[version] === parts.length &&
    hasValidIdentity(parts) &&
    hasValidVersionFields(parts)
  )
}

/** Fields every version carries: email, name, locale and the validity window. */
function hasValidIdentity(parts: unknown[]): boolean {
  const [, email, name, locale, issuedAt, expiresAt] = parts
  return (
    isNonEmptyString(email, 254) &&
    isNonEmptyString(name, 100) &&
    isLocale(locale) &&
    isEpochSeconds(issuedAt) &&
    isEpochSeconds(expiresAt) &&
    expiresAt > issuedAt
  )
}

/** The subject (v2+), the SMS opt-in (v3+) and the message (v4). */
function hasValidVersionFields(parts: unknown[]): boolean {
  const [version, , , , , , subject, , , , message] = parts
  if (version === 1) return true
  if (!isOptionalSubject(subject)) return false
  if (version === 2) return true
  if (!isSmsFields(parts)) return false
  return version === 3 || (typeof message === 'string' && isValidMessage(message))
}

function parsePayload(value: string): ContactTokenPayload | undefined {
  const parts = parseJsonArray(value)
  if (parts === undefined) return undefined
  if (!isContactTokenPayload(parts)) return undefined
  const [, email, name, locale, issuedAt, expiresAt, subject, phone, marketing, transactional, message] = parts
  return {
    email,
    name,
    locale,
    issuedAt,
    expiresAt,
    ...(subject ? { subject } : {}),
    ...(phone ? { sms: { phone, marketing: marketing === true, transactional: transactional === true } } : {}),
    ...(message ? { message } : {}),
  }
}

export type ContactTokenInput = {
  email: string
  name: string
  locale: Locale
  subject?: string
  sms?: ContactSmsOptIn
  /** What the visitor wrote in the message box (v4+), when anything. */
  message?: string
}

/**
 * Signs a new verification token. Throws `ContactTokenError('missing_secret')`
 * when `CONTACT_FORM_TOKEN_SECRET` is not configured — a loud refusal, never a
 * silent unsigned token. `now` and `secret` are injectable for tests.
 */
export function createContactToken(
  input: ContactTokenInput,
  now: number = Date.now(),
  secret: string | undefined = readContactTokenSecret(),
): { token: string; expiresAt: number } {
  if (!secret) {
    throw new ContactTokenError('missing_secret', 'CONTACT_FORM_TOKEN_SECRET is not configured')
  }
  const issuedAt = Math.floor(now / 1000)
  const expiresAt = issuedAt + CONTACT_TOKEN_TTL_SECONDS
  const subject = input.subject ?? ''
  const sms = input.sms ?? { phone: '', marketing: false, transactional: false }
  const encoded = base64urlEncode(
    JSON.stringify([
      CONTACT_TOKEN_VERSION,
      input.email,
      input.name,
      input.locale,
      issuedAt,
      expiresAt,
      subject,
      sms.phone,
      sms.marketing,
      sms.transactional,
      input.message ?? '',
    ]),
  )
  return { token: `${encoded}.${sign(secret, encoded)}`, expiresAt: expiresAt * 1000 }
}

/**
 * Verifies a token: format, signature (timing-safe), version, and expiry.
 * A missing secret is a server misconfiguration, not a bad link: it returns
 * `unconfigured` (logged loudly) so the page can tell the visitor to retry
 * later instead of claiming the link is invalid.
 * `now` is injectable for tests.
 */
export function verifyContactToken(token: string, now: number = Date.now()): ContactTokenResult {
  const secret = readContactTokenSecret()
  if (!secret) {
    console.error('[contact-token] CONTACT_FORM_TOKEN_SECRET is not configured; refusing to verify tokens')
    return { status: 'unconfigured' }
  }

  const dot = token.indexOf('.')
  if (dot <= 0 || dot === token.length - 1 || token.includes('.', dot + 1)) {
    return { status: 'invalid' }
  }
  const encoded = token.slice(0, dot)
  const signature = token.slice(dot + 1)

  if (!safeEqualHex(sign(secret, encoded), signature)) return { status: 'invalid' }

  const decoded = base64urlDecode(encoded)
  if (decoded === undefined) return { status: 'invalid' }
  const payload = parsePayload(decoded)
  if (!payload) return { status: 'invalid' }

  if (payload.expiresAt <= Math.floor(now / 1000)) return { status: 'expired' }
  return { status: 'verified', payload }
}
