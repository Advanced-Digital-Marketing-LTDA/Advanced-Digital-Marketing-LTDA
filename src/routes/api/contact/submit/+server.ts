import { json, redirect } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import type { Locale } from '$lib/locale'
import { isValidEmail } from '$lib/server/checkout'
import { parseJsonBody, resolveClientAddress, rateLimitOrError, upstreamErrorResponse, type ParseOutcome } from '$lib/server/api-route'
import { submitContactRequest } from '$lib/server/contact'
import { CONTACT_TOKEN_SUBJECT_MAX_LENGTH, ContactTokenError, isValidMessage, type ContactSmsOptIn } from '$lib/server/contact-token'
import { normalizePhone } from '$lib/phone'
import { ProtonMailError } from '$lib/server/proton-mail'
import { containsControlCharacter } from '$lib/server/text'

// API routes run on the Node server (adapter-node); the root layout's prerender/trailingSlash
// settings must not apply to them.
export const prerender = false
export const trailingSlash = 'ignore'

const NAME_MAX_LENGTH = 100

function isValidName(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return trimmed.length >= 1 && trimmed.length <= NAME_MAX_LENGTH && !containsControlCharacter(trimmed)
}

/**
 * Optional subject carried from the originating CTA (service option). Capped
 * and control-character-free like the name — it reaches email copy and the
 * owner notification.
 */
function isValidSubject(value: string): boolean {
  return value.length <= CONTACT_TOKEN_SUBJECT_MAX_LENGTH && !containsControlCharacter(value)
}

/** Only the two shipped locales are accepted — never a silent default (AGENTS.md). */
function isValidLocale(value: unknown): value is Locale {
  return value === 'en-US' || value === 'pt-BR'
}

/** Fields extracted from the request body after validation. */
interface ValidPayload {
  name: string
  email: string
  locale: Locale
  subject?: string
  sms?: ContactSmsOptIn
  message?: string
}

/** Validation outcome: the typed payload, or the error code to return. */
type ValidationOutcome = { payload: ValidPayload } | { error: string }

type SmsOutcome = { sms?: ContactSmsOptIn } | { error: string }

/** An SMS consent box: absent means unticked; anything but a boolean is rejected. */
function isSmsConsent(value: unknown): value is boolean | undefined {
  return value === undefined || typeof value === 'boolean'
}

/** A ticked SMS box needs a mobile number that normalizes to E.164. */
function smsOptIn(raw: string, locale: Locale, marketing: boolean, transactional: boolean): SmsOutcome {
  if (!raw) return { error: 'phone_required' }
  const phone = normalizePhone(raw, locale)
  return phone ? { sms: { phone, marketing, transactional } } : { error: 'invalid_phone' }
}

/**
 * SMS opt-in: a ticked SMS box needs a valid mobile number, and a number with
 * no SMS box ticked is refused (it would be stored without consent).
 */
function validateSms(payload: Record<string, unknown>, locale: Locale): SmsOutcome {
  const { smsMarketing, smsTransactional, phone } = payload
  if (!isSmsConsent(smsMarketing) || !isSmsConsent(smsTransactional)) return { error: 'invalid_sms_consent' }
  const raw = trimmedText(phone)
  const marketing = smsMarketing === true
  const transactional = smsTransactional === true
  if (marketing || transactional) return smsOptIn(raw, locale, marketing, transactional)
  return raw ? { error: 'sms_consent_required' } : {}
}

/**
 * The deliberate boolean choices: email contact consent, then the separate
 * Terms of Service / Privacy Policy agreement. Anything but exactly `true`
 * — missing, "yes", "1" — is rejected, because each box is the legal basis
 * for what it covers.
 */
function consentError(payload: Record<string, unknown>): string | undefined {
  if (payload.consent !== true) return 'consent_required'
  if (payload.termsConsent !== true) return 'terms_required'
  return undefined
}

/** A payload string field, trimmed; anything that is not a string reads as empty. */
function trimmedText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** The first failing check of name, email, the consent boxes and the locale. */
function contactError(payload: Record<string, unknown>): string | undefined {
  if (!isValidName(trimmedText(payload.name))) return 'invalid_name'
  if (!isValidEmail(trimmedText(payload.email))) return 'invalid_email'
  return consentError(payload) ?? (isValidLocale(payload.locale) ? undefined : 'invalid_locale')
}

/** Optional subject: absent, or within the subject limits. */
function validateSubject(payload: Record<string, unknown>): { subject?: string } | { error: string } {
  const subject = trimmedText(payload.subject)
  if (!subject) return {}
  return isValidSubject(subject) ? { subject } : { error: 'invalid_subject' }
}

/** Optional message: absent, or within the message limits. Line breaks are stored as \n. */
function validateMessage(payload: Record<string, unknown>): { message?: string } | { error: string } {
  if (payload.message === undefined) return {}
  if (typeof payload.message !== 'string') return { error: 'invalid_message' }
  const message = payload.message.trim().replace(/\r\n?/g, '\n')
  if (!message) return {}
  return isValidMessage(message) ? { message } : { error: 'invalid_message' }
}

function validatePayload(payload: Record<string, unknown>): ValidationOutcome {
  const error = contactError(payload)
  if (error) return { error }
  const locale = payload.locale as Locale
  const sms = validateSms(payload, locale)
  if ('error' in sms) return sms
  const subject = validateSubject(payload)
  if ('error' in subject) return subject
  const message = validateMessage(payload)
  if ('error' in message) return message
  return { payload: { name: trimmedText(payload.name), email: trimmedText(payload.email), locale, ...subject, ...sms, ...message } }
}

/**
 * FormDataEntryValue can be a File, and String(file) would render
 * '[object Object]' — only real strings pass.
 */
function formText(form: FormData, key: string): string {
  const value = form.get(key)
  return typeof value === 'string' ? value : ''
}

/** Native form fields as the JSON payload shape: a checkbox is present only when ticked. */
function nativeFormPayload(form: FormData): Record<string, unknown> {
  const ticked = (key: string) => form.get(key) !== null
  const payload: Record<string, unknown> = {
    name: formText(form, 'name'),
    email: formText(form, 'email'),
    consent: ticked('consent'),
    termsConsent: ticked('termsConsent'),
    phone: formText(form, 'phone'),
    message: formText(form, 'message'),
    smsMarketing: ticked('smsMarketing'),
    smsTransactional: ticked('smsTransactional'),
    locale: formText(form, 'locale'),
  }
  const subject = formText(form, 'subject')
  if (subject.trim()) payload.subject = subject
  return payload
}

/**
 * Parses the request body as JSON (the JS flow) or urlencoded (the native
 * no-JavaScript form POST: method=post + action=/api/contact/submit). The
 * consent checkbox only appears in urlencoded bodies when checked, so a
 * native submission maps checked → true, absent → not consented — the same
 * deliberate boolean requirement as the JSON flow.
 */
async function parseContactBody(request: Request): Promise<ParseOutcome> {
  const contentType = request.headers.get('content-type') ?? ''
  if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return { response: json({ error: 'invalid_json' }, { status: 400 }) }
    }
    return { payload: nativeFormPayload(form) }
  }
  return parseJsonBody(request)
}

/** Contact page for each locale — the target of native (no-JS) form redirects. */
const CONTACT_ROUTES: Record<Locale, string> = {
  'en-US': '/contact/',
  'pt-BR': '/pt-br/contato/',
}

/** Preserve only the validated service subject; never put contact details in a redirect URL. */
function nativeContactLocation(payload: { locale?: unknown; subject?: unknown }, outcome: 'sent' | 'error', code: string): string {
  const locale = payload.locale === 'pt-BR' ? 'pt-BR' : 'en-US'
  const params = new URLSearchParams({ [outcome]: code })
  const subject = typeof payload.subject === 'string' ? payload.subject.trim() : ''
  if (subject && isValidSubject(subject)) params.set('subject', subject)
  return `${CONTACT_ROUTES[locale]}?${params}`
}

async function submitOrError(payload: ValidPayload, native: boolean): Promise<Response> {
  try {
    const result = await submitContactRequest(payload)
    if (native) {
      // A no-JavaScript submission is a full-page flow: send the browser back
      // to the contact page with a success marker (never raw JSON).
      throw redirect(303, nativeContactLocation(payload, 'sent', '1'))
    }
    return json({ ok: true, expiresInHours: result.expiresInHours })
  } catch (error) {
    if (native && (error instanceof ProtonMailError || error instanceof ContactTokenError)) {
      const code = error instanceof ProtonMailError ? error.code : 'server_misconfigured'
      console.error(`[contact] Proton Mail send failed: ${code}`)
      throw redirect(303, nativeContactLocation(payload, 'error', code))
    }
    if (error instanceof ProtonMailError) {
      return upstreamErrorResponse(error, 'contact', 'Proton Mail send')
    }
    if (error instanceof ContactTokenError) {
      console.error(`[contact] token signing failed: ${error.code}`)
      return json({ error: 'server_misconfigured' }, { status: 503 })
    }
    throw error
  }
}

/**
 * POST /api/contact/submit
 *
 * Request:  { name, email, consent: true, termsConsent: true, locale, subject?,
 *            phone?, smsMarketing?, smsTransactional?, message? }
 * Response: { ok: true, expiresInHours } — the verification email is sent;
 * the client then tells the visitor to check their inbox. A token is never
 * returned to the browser; the verification link only goes out by email.
 *
 * Every accepted request here sends an email through Proton Mail, so abuse is
 * throttled per client IP before any email is sent.
 */
export const POST: RequestHandler = async ({ request, getClientAddress }) => {
  // Native (no-JS) form posts are urlencoded and expect a browser flow (303
  // redirect to the contact page); JavaScript requests get JSON as before.
  const native = (request.headers.get('content-type') ?? '').includes('application/x-www-form-urlencoded')

  const parsed = await parseContactBody(request)
  if ('response' in parsed) {
    if (native) throw redirect(303, nativeContactLocation({}, 'error', 'invalid_json'))
    return parsed.response
  }

  const validated = validatePayload(parsed.payload)
  if ('error' in validated) {
    if (native) {
      throw redirect(303, nativeContactLocation(parsed.payload, 'error', validated.error))
    }
    return json({ error: validated.error }, { status: 400 })
  }

  const resolved = resolveClientAddress(getClientAddress, 'contact')
  if ('response' in resolved) {
    if (native) throw redirect(303, nativeContactLocation(validated.payload, 'error', 'client_address_unavailable'))
    return resolved.response
  }

  const rateLimited = rateLimitOrError('contactSubmit', resolved.address, 'contact', 'contact submission')
  if ('response' in rateLimited) {
    if (native) throw redirect(303, nativeContactLocation(validated.payload, 'error', 'rate_limited'))
    return rateLimited.response
  }

  return submitOrError(validated.payload, native)
}
