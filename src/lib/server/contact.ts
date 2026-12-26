/**
 * Opt-in contact form flow (double opt-in).
 *
 *   1. Visitor submits name + email + explicit consent on /contact/, plus an
 *      optional mobile number with separate SMS marketing / transactional
 *      consents.
 *   2. The server signs a stateless token (see contact-token.ts) and sends a
 *      verification email through Proton Mail (see proton-mail.ts) with a link back to
 *      the localized verify page.
 *   3. Clicking the link verifies the token; the verified contact becomes a
 *      Frappe CRM lead with its consent record as a note (see frappe-crm.ts),
 *      and is emailed to the owner so the lead also lands in the same inbox
 *      the site's mailto/WhatsApp channels used before.
 *
 * There is no local database: the token is the only state, and Proton Mail is the
 * mail system of record — matching how Stripe owns all checkout state.
 *
 * Failure philosophy (AGENTS.md): every misconfiguration fails loud on the
 * server log with a stable error code for the caller. The owner notification
 * inside `verifyContactRequest` is the one flow that reports failure *to the
 * visitor* as well as the log: the address is verified, but if the owner was
 * not notified the page says so and the token stays unmarked so the next
 * click retries — never a silent "verified" that hides a lost lead.
 */
import { createHash } from 'node:crypto'
import { EMAIL } from '$lib/constants'
import type { Locale } from '$lib/locale'
import {
  CONTACT_TOKEN_TTL_SECONDS,
  createContactToken,
  verifyContactToken,
  type ContactSmsOptIn,
  type ContactTokenResult,
} from './contact-token.ts'
import { addFrappeLeadNote, createFrappeLead, FrappeCrmError } from './frappe-crm.ts'
import { ProtonMailError, sendProtonMailMessage } from './proton-mail.ts'
import { publicSiteOrigin } from './site-url.ts'

/**
 * HTML-escapes visitor-controlled text (the name) before it is interpolated
 * into the HTML email — mail clients do not run scripts, but injected markup
 * would still render and could be used for phishing.
 */
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** Localized verify-page routes (one per locale, mirroring LOCALE_ROUTES). */
export const CONTACT_VERIFY_ROUTES: Record<Locale, string> = {
  'en-US': '/contact/verify/',
  'pt-BR': '/pt-br/contato/verificar/',
}

export type ContactSubmitInput = {
  name: string
  email: string
  locale: Locale
  /** Free-text subject carried from the CTA that opened the form (optional). */
  subject?: string
  /** SMS opt-in: present only when the visitor ticked an SMS box and gave a number. */
  sms?: ContactSmsOptIn
  /** What the visitor wrote in the message box (optional). */
  message?: string
}

export type ContactSubmitResult = {
  /** How long the verification link stays valid (for the "check your inbox" copy). */
  expiresInHours: number
}

export type ContactVerifyResult =
  | { status: 'verified'; name: string; email: string }
  /** The address was verified but the owner notification failed; the token is
   *  unmarked, so clicking the link again retries the notification. */
  | { status: 'notification_failed'; name: string; email: string }
  | { status: 'invalid' }
  | { status: 'expired' }
  /** `CONTACT_FORM_TOKEN_SECRET` is missing — a server problem, not a bad link. */
  | { status: 'unconfigured' }

/** Full verification URL for the localized route (public HTTPS origin). */
export function contactVerificationUrl(token: string, locale: Locale): string {
  return new URL(CONTACT_VERIFY_ROUTES[locale], publicSiteOrigin()).toString() + `?token=${encodeURIComponent(token)}`
}

/**
 * The inbox that receives verified-contact notifications.
 * `CONTACT_FORM_OWNER_EMAIL` wins; the site's public contact address is the
 * documented default, logged loudly when the fallback is taken.
 */
export function contactOwnerEmail(): string {
  const configured = process.env.CONTACT_FORM_OWNER_EMAIL?.trim()
  if (configured) return configured
  console.error('[contact] CONTACT_FORM_OWNER_EMAIL is not set; using the site contact address as the owner inbox')
  return EMAIL
}

/* ─── Verification email copy (localized) ─────────────────────────────── */

function verificationSubject(locale: Locale): string {
  return locale === 'pt-BR'
    ? 'Confirme sua solicitação de contato — Advanced Digital Marketing'
    : 'Confirm your contact request — Advanced Digital Marketing'
}

function verificationText(name: string, url: string, locale: Locale): string {
  return locale === 'pt-BR'
    ? `Olá ${name},

Você solicitou que a Advanced Digital Marketing entrasse em contato. Para confirmar seu endereço de e-mail e concluir sua solicitação, abra o link abaixo:

${url}

Este link expira em 72 horas. Se você não fez esta solicitação, basta ignorar este e-mail — nada mais acontecerá.

— Advanced Digital Marketing LTDA
São Paulo · advanceddigitalmarketingltda.com`
    : `Hi ${name},

You asked Advanced Digital Marketing to get in touch. To confirm your email address and complete your request, open the link below:

${url}

This link expires in 72 hours. If you did not submit this request, you can simply ignore this email — nothing else will happen.

— Advanced Digital Marketing LTDA
São Paulo · advanceddigitalmarketingltda.com`
}

function verificationHtml(name: string, url: string, locale: Locale): string {
  const heading = locale === 'pt-BR' ? 'Confirme seu e-mail' : 'Confirm your email'
  const lead =
    locale === 'pt-BR'
      ? `Olá ${escapeHtml(name)}, você solicitou que a Advanced Digital Marketing entrasse em contato. Confirme seu endereço de e-mail para concluir sua solicitação.`
      : `Hi ${escapeHtml(name)}, you asked Advanced Digital Marketing to get in touch. Confirm your email address to complete your request.`
  const cta = locale === 'pt-BR' ? 'Confirmar e-mail' : 'Confirm email'
  const expires =
    locale === 'pt-BR'
      ? 'Este link expira em 72 horas. Se você não fez esta solicitação, ignore este e-mail.'
      : 'This link expires in 72 hours. If you did not submit this request, ignore this email.'
  const base = publicSiteOrigin()
  return `<!doctype html><html lang="${locale === 'pt-BR' ? 'pt-BR' : 'en'}"><body style="margin:0;padding:0;background:#121212">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#121212"><tr><td align="center" style="padding:48px 16px">
    <table role="presentation" width="100%" style="max-width:560px;background:#f2efe9;border:1px solid #e5e0d6;font-family:Helvetica,Arial,sans-serif">
      <tr><td style="padding:32px 36px">
        <p style="margin:0 0 24px;color:#e83828;font-size:12px;letter-spacing:0.14em;text-transform:uppercase">ADVANCED DIGITAL MARKETING</p>
        <h1 style="margin:0 0 16px;color:#121212;font-size:24px;line-height:1.2">${heading}</h1>
        <p style="margin:0 0 28px;color:#3d3d3d;font-size:15px;line-height:1.6">${lead}</p>
        <p style="margin:0 0 28px"><a href="${url}" style="display:inline-block;background:#e83828;color:#f2efe9;text-decoration:none;padding:14px 28px;font-size:13px;letter-spacing:0.12em;text-transform:uppercase">${cta}</a></p>
        <p style="margin:0;color:#6b6b6b;font-size:13px;line-height:1.6">${expires}</p>
        <p style="margin:24px 0 0;padding-top:20px;border-top:1px solid #e5e0d6;color:#6b6b6b;font-size:12px;line-height:1.6">Advanced Digital Marketing LTDA · São Paulo, Brasil<br /><a href="${base}" style="color:#e83828;text-decoration:none">advanceddigitalmarketingltda.com</a></p>
      </td></tr>
    </table>
  </td></tr></table></body></html>`
}

/* ─── Owner notification copy (localized) ─────────────────────────────── */

function ownerNotificationSubject(name: string, email: string, locale: Locale): string {
  return locale === 'pt-BR'
    ? `Novo contato verificado: ${name} <${email}>`
    : `New verified contact: ${name} <${email}>`
}

function ownerNotificationText(contact: VerifiedContact): string {
  const { name, email, locale } = contact
  const next =
    locale === 'pt-BR'
      ? 'Responda a este contato pelo e-mail acima em até um dia útil.'
      : 'Reply to this contact at the address above within one business day.'
  return `Name: ${name}
Email: ${email}
${consentRecord(contact)}

${next}

— advanceddigitalmarketingltda.com/contact`
}

/** The visitor's message, quoted so its lines cannot pass for the record above them. */
function messageLines(message: string | undefined): string {
  if (!message) return ''
  const quoted = message.split('\n').map((line) => `> ${line}`).join('\n')
  return `\nMessage:\n${quoted}`
}

/** Subject, contact consent, SMS consents, locale and message: shared by the owner email and the CRM note. */
function consentRecord({ issuedAt, locale, subject, sms, message }: VerifiedContact): string {
  const when = new Date(issuedAt * 1000).toISOString()
  const consent =
    locale === 'pt-BR'
      ? 'consentimento explícito de contato registrado'
      : 'explicit contact consent recorded'
  const subjectLine = subject ? `Subject: ${subject}\n` : ''
  return `${subjectLine}${consent} at: ${when} (UTC)
${smsConsentLines(sms, when)}
Locale: ${locale}${messageLines(message)}`
}

/** The consent record as HTML paragraphs for the Frappe CRM note (Text Editor field). */
function crmNoteHtml(contact: VerifiedContact): string {
  return consentRecord(contact)
    .split('\n')
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('')
}

/** SMS opt-in record for the owner notification: the number and each consent, timestamped. */
function smsConsentLines(sms: ContactSmsOptIn | undefined, when: string): string {
  if (!sms) return 'SMS: no SMS consent given'
  const consent = (given: boolean) => (given ? `consent given at ${when} (UTC)` : 'no consent')
  return `Mobile: ${sms.phone}
SMS marketing messages: ${consent(sms.marketing)}
SMS transactional messages: ${consent(sms.transactional)}`
}

/* ─── Flow entry points ───────────────────────────────────────────────── */

/**
 * Validates nothing itself — the endpoint validates before calling — but
 * signs the token and sends the verification email. Throws `ContactTokenError`
 * or `ProtonMailError`; callers map codes to HTTP statuses.
 */
export async function submitContactRequest(input: ContactSubmitInput): Promise<ContactSubmitResult> {
  const { token } = createContactToken({
    email: input.email,
    name: input.name,
    locale: input.locale,
    ...(input.subject ? { subject: input.subject } : {}),
    ...(input.sms ? { sms: input.sms } : {}),
    ...(input.message ? { message: input.message } : {}),
  })
  const url = contactVerificationUrl(token, input.locale)
  await sendProtonMailMessage({
    toEmail: input.email,
    toName: input.name,
    subject: verificationSubject(input.locale),
    textPart: verificationText(input.name, url, input.locale),
    htmlPart: verificationHtml(input.name, url, input.locale),
  })
  return { expiresInHours: CONTACT_TOKEN_TTL_SECONDS / 3600 }
}

/**
 * Best-effort dedupe for owner notifications, keyed by token hash.
 *
 * The verification link is stateless and therefore inherently replayable; a
 * double click (or a resent link) would otherwise email the owner twice for
 * the same consent. This map remembers processed token hashes for the token's
 * lifetime and skips the notification on replays. Like the in-memory rate
 * limiter, it is per-serverless-instance — documented as best-effort, not a
 * hard guarantee — and is size-capped so it can never grow without bound.
 */
const processedVerifications = new Map<string, number>()

const MAX_PROCESSED_VERIFICATIONS = 10_000

function markProcessed(token: string, expiresAtMs: number, now: number): boolean {
  // Purge entries whose tokens have already expired — they can never replay.
  for (const [hash, expires] of processedVerifications) {
    if (expires <= now) processedVerifications.delete(hash)
  }
  const hash = createHash('sha256').update(token).digest('hex')
  if (processedVerifications.has(hash)) return false
  if (processedVerifications.size >= MAX_PROCESSED_VERIFICATIONS) {
    // Map preserves insertion order: drop the oldest entry.
    const oldest = processedVerifications.keys().next()
    if (!oldest.done) processedVerifications.delete(oldest.value)
  }
  processedVerifications.set(hash, expiresAtMs)
  return true
}

/**
 * Removes a token from the processed set so a failed owner notification can
 * be retried on the next verification click instead of losing the lead.
 */
function unmarkProcessed(token: string): void {
  const hash = createHash('sha256').update(token).digest('hex')
  processedVerifications.delete(hash)
}

/** Test hook: clears processed-token state. Never called from production paths. */
export function resetProcessedVerifications(): void {
  processedVerifications.clear()
  deliveryProgress.clear()
}

/** Test hook: number of tracked tokens. Never called from production paths. */
export function processedVerificationCount(): number {
  return processedVerifications.size
}

/**
 * In-flight owner notifications keyed by token hash.
 *
 * Two requests for the same token can overlap: the first marks the token and
 * waits for Proton Mail while the second would otherwise see the marker and return
 * `verified` immediately — even if the first send then fails. Concurrent
 * requests therefore await the SAME in-flight send result instead of treating
 * an in-progress marker as a successful delivery. Entries are removed as soon
 * as the send settles (success or failure), so a later replay still hits the
 * processed-set dedupe on success or retries on failure.
 */
const inFlightNotifications = new Map<string, Promise<void>>()

type VerifiedContact = {
  token: string
  name: string
  email: string
  locale: Locale
  issuedAt: number
  subject: string | undefined
  sms: ContactSmsOptIn | undefined
  message: string | undefined
}

/**
 * Delivery steps already done per token hash, kept while another step fails
 * so the retry click redoes only what failed. A step Frappe or Proton Mail
 * confirmed is never repeated; a lead Frappe saved but did not confirm (a
 * timeout or an unreadable response) is created again on retry. Removed once
 * every step succeeds; size-capped like the processed set.
 */
type DeliveryProgress = { leadName?: string; noted: boolean; emailed: boolean }
const deliveryProgress = new Map<string, DeliveryProgress>()

function progressFor(hash: string): DeliveryProgress {
  let progress = deliveryProgress.get(hash)
  if (progress === undefined) {
    if (deliveryProgress.size >= MAX_PROCESSED_VERIFICATIONS) {
      const oldest = deliveryProgress.keys().next()
      if (!oldest.done) deliveryProgress.delete(oldest.value)
    }
    progress = { noted: false, emailed: false }
    deliveryProgress.set(hash, progress)
  }
  return progress
}

/** Creates the CRM lead, then its consent note, skipping whatever an earlier attempt already created. */
async function deliverToCrm(progress: DeliveryProgress, input: VerifiedContact): Promise<void> {
  progress.leadName ??= await createFrappeLead({ name: input.name, email: input.email, mobile: input.sms?.phone })
  if (progress.noted) return
  await addFrappeLeadNote({
    leadName: progress.leadName,
    title: 'Website contact form consent',
    contentHtml: crmNoteHtml(input),
  })
  progress.noted = true
}

/** Emails the owner the verified contact, unless an earlier attempt already did. */
async function deliverOwnerEmail(progress: DeliveryProgress, input: VerifiedContact): Promise<void> {
  if (progress.emailed) return
  await sendProtonMailMessage({
    toEmail: contactOwnerEmail(),
    toName: 'Advanced Digital Marketing',
    subject: ownerNotificationSubject(input.name, input.email, input.locale),
    textPart: ownerNotificationText(input),
    // The owner's normal Reply action must reach the verified lead, not
    // bounce back to the site's own inbox (sender) address.
    replyToEmail: input.email,
  })
  progress.emailed = true
}

/** One loud server-log line per failed delivery step. */
function logDeliveryFailure(error: unknown): void {
  if (error instanceof FrappeCrmError) {
    const next = error.code === 'missing_config' ? 'every click fails until the setting is fixed' : 'will retry on next click'
    console.error(`[contact] Frappe CRM delivery (lead or consent note) failed after verification; ${next}: ${error.code}: ${error.message}`)
  } else if (error instanceof ProtonMailError) {
    console.error(`[contact] owner notification failed after verification; will retry on next click: ${error.code}`)
  } else {
    console.error('[contact] owner notification failed after verification; will retry on next click', error)
  }
}

/**
 * Sends the verified contact to Frappe CRM and emails the owner. The two run
 * independently, so one failing never stops the other. If either fails, every
 * failure is logged, the token is unmarked and the first error rethrown: each
 * awaiter reports `notification_failed` and a later click retries the step
 * that failed.
 */
async function deliverOwnerNotification(input: VerifiedContact): Promise<void> {
  const hash = createHash('sha256').update(input.token).digest('hex')
  const progress = progressFor(hash)
  const outcomes = await Promise.allSettled([deliverToCrm(progress, input), deliverOwnerEmail(progress, input)])
  const failures = outcomes.filter((outcome) => outcome.status === 'rejected').map((outcome) => outcome.reason as unknown)
  if (failures.length === 0) {
    deliveryProgress.delete(hash)
    return
  }
  // The address is verified; only delivery failed. Fail loud on the server
  // log AND tell the visitor (a silent 'verified' would claim the request
  // reached us when it did not), and unmark the token so a later click
  // retries instead of losing the lead.
  unmarkProcessed(input.token)
  failures.forEach(logDeliveryFailure)
  throw failures[0]
}

/**
 * Verifies a submission token and, on first use, emails the owner the
 * verified contact details. Returns the page state for the verify page.
 * `now` is injectable for tests.
 */
export async function verifyContactRequest(token: string, now: number = Date.now()): Promise<ContactVerifyResult> {
  const result: ContactTokenResult = verifyContactToken(token, now)
  if (result.status !== 'verified') {
    if (result.status === 'expired') return { status: 'expired' }
    if (result.status === 'unconfigured') return { status: 'unconfigured' }
    return { status: 'invalid' }
  }
  const { name, email, locale, issuedAt, expiresAt, subject, sms, message } = result.payload

  const hash = createHash('sha256').update(token).digest('hex')
  let notification = inFlightNotifications.get(hash)
  if (notification === undefined) {
    if (markProcessed(token, expiresAt * 1000, now)) {
      notification = deliverOwnerNotification({ token, name, email, locale, issuedAt, subject, sms, message })
      inFlightNotifications.set(hash, notification)
      // Clear the in-flight entry on BOTH outcomes (success and failure) so a
      // later replay hits the processed-set dedupe on success or retries on
      // failure; the settlement handlers consume the rejection so no promise
      // goes unhandled (the awaiter below handles it for the caller).
      notification.then(
        () => inFlightNotifications.delete(hash),
        () => inFlightNotifications.delete(hash),
      )
    }
  }

  if (notification !== undefined) {
    try {
      await notification
    } catch {
      return { status: 'notification_failed', name, email }
    }
  }
  return { status: 'verified', name, email }
}

/**
 * Shared verify-page loader used by both localized routes — the en and pt-BR
 * loaders call this so the token extraction + verification behavior cannot
 * diverge (AGENTS.md: DO create reusable code).
 */
export async function contactVerifyPageData(url: URL): Promise<{ verify: ContactVerifyResult }> {
  const token = url.searchParams.get('token') ?? ''
  return { verify: await verifyContactRequest(token) }
}
