/**
 * Stripe webhook handling for `POST /api/webhooks/stripe`.
 *
 * The actionable events are `checkout.session.completed` and, for a payment
 * method that settles later, `checkout.session.async_payment_succeeded`, both
 * with `payment_status: paid`: email the owner (the order handoff for both
 * locales' checkouts). Signature-verified with the
 * `STRIPE_WEBHOOK_SECRET`; redeliveries are deduped in memory, by event and by
 * paid session.
 */
import { EMAIL } from '$lib/constants'
import { ProtonMailError, sendProtonMailMessage } from './proton-mail.ts'
import {
  STRIPE_SIGNATURE_MAX_AGE_SECONDS,
  StripeError,
  getCheckoutSession,
  verifyStripeWebhookSignature,
  type CheckoutSessionStatus,
} from './stripe.ts'
import { isProcessed, markProcessed, unmarkProcessed } from './webhook-dedupe.ts'

// Re-exported so existing consumers/tests keep importing it from this module.
export { resetWebhookDedupe } from './webhook-dedupe.ts'

/** Events that can report a paid session: paid at checkout, or settled later. */
const PAID_EVENTS: ReadonlySet<string> = new Set(['checkout.session.completed', 'checkout.session.async_payment_succeeded'])

export type StripeWebhookOutcome =
  | { handled: true; action: string }
  | { handled: false; code: 'missing_secret' | 'bad_signature' | 'stale_timestamp' | 'malformed' | 'processing_failed' }

/**
 * Determines the inbox address used for owner notifications.
 *
 * @returns The configured owner email address, or the site contact address when no owner email is configured.
 */
function ownerEmail(): string {
  const configured = process.env.CONTACT_FORM_OWNER_EMAIL?.trim()
  if (configured) return configured
  console.error('[stripe-webhook] CONTACT_FORM_OWNER_EMAIL is not set; using the site contact address as the owner inbox')
  return EMAIL
}

function sessionNotificationText(session: CheckoutSessionStatus): string {
  const reference = session.clientReferenceId ?? '(no reference)'
  const amount =
    session.amountTotal === null || session.currency === null
      ? '(unknown)'
      : `${session.currency.toUpperCase()} ${session.amountTotal}`
  return [
    'A new Stripe checkout session was completed and paid.',
    '',
    `Session id: ${session.id}`,
    `Reference: ${reference}`,
    `Amount: ${amount}`,
    `Customer email: ${session.customerEmail ?? '(not provided)'}`,
    '',
    'Manage it in the Stripe dashboard: Dashboard → Payments.',
  ].join('\n')
}

/**
 * Processes a verified Stripe webhook event and sends an owner notification for paid checkout sessions.
 *
 * Duplicate events are acknowledged without sending another notification. Unsupported event types are acknowledged without action, while processing failures remain retryable.
 *
 * @param input - Webhook payload, signature, optional timestamp, and injectable session and email handlers.
 * @returns The webhook handling result, including whether the event was handled and the resulting action or failure code.
 */
export async function processStripeWebhookEvent(input: {
  payload: string
  signatureHeader: string | null | undefined
  now?: number
  getSessionImpl?: typeof getCheckoutSession
  sendEmail?: typeof sendProtonMailMessage
}): Promise<StripeWebhookOutcome> {
  const now = input.now ?? Date.now()
  const getSession = input.getSessionImpl ?? getCheckoutSession
  const sendEmail = input.sendEmail ?? sendProtonMailMessage

  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? ''
  const verified = verifyStripeWebhookSignature({ payload: input.payload, signatureHeader: input.signatureHeader, secret })
  if (!verified.ok) return { handled: false, code: verified.code }
  // Reject BOTH directions outside the window: a future-dated signature would
  // otherwise ride the replay window.
  const age = now - verified.ts * 1000
  if (age < 0 || age > STRIPE_SIGNATURE_MAX_AGE_SECONDS * 1000) {
    return { handled: false, code: 'stale_timestamp' }
  }

  const event = parseStripeEvent(input.payload)
  if (!event) return { handled: false, code: 'malformed' }
  const { eventId, type, sessionId } = event
  if (!eventId) return { handled: false, code: 'malformed' }

  if (isProcessed(eventId)) {
    console.info(`[stripe-webhook] duplicate event ${eventId}; acknowledging without re-notifying`)
    return { handled: true, action: 'deduplicated' }
  }

  // Other event types are valid but have no handler — acknowledge them so Stripe stops retrying.
  if (!PAID_EVENTS.has(type)) {
    markProcessed(eventId)
    console.info(`[stripe-webhook] ignoring event type ${type || '(unknown)'} (no action configured)`)
    return { handled: true, action: 'ignored' }
  }
  if (!sessionId) return { handled: false, code: 'malformed' }

  // Marked only after event + session validation: a lookup or notification
  // failure unmarks (below) so Stripe's redelivery (route returns 5xx for
  // processing_failed) retries instead of acknowledging a lost notification.
  markProcessed(eventId)

  try {
    await notifyPaidSession(sessionId, getSession, sendEmail)
    return { handled: true, action: type }
  } catch (error) {
    // Loud on the server log AND retryable: unmark so Stripe's redelivery can
    // process the event again instead of permanently losing the notification.
    unmarkProcessed(eventId)
    if (error instanceof StripeError) {
      console.error(`[stripe-webhook] session lookup failed for ${sessionId}: ${error.code}`)
    } else if (error instanceof ProtonMailError) {
      console.error(`[stripe-webhook] owner notification failed for ${sessionId}: ${error.code}`)
    } else {
      console.error(`[stripe-webhook] processing failed for ${sessionId}`, error)
    }
    return { handled: false, code: 'processing_failed' }
  }
}

/** Parses the Stripe event payload into its id, type and (for completed
 *  sessions) the session id — kept separate so the processor stays flat. */
function parseStripeEvent(payload: string): { eventId: string | undefined; type: string; sessionId: string | undefined } | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(payload)
  } catch {
    return undefined
  }
  if (typeof parsed !== 'object' || parsed === null) return undefined
  const record = parsed as Record<string, unknown>
  const eventId = typeof record.id === 'string' ? record.id : undefined
  const type = typeof record.type === 'string' ? record.type : ''
  const object = typeof record.data === 'object' && record.data !== null ? (record.data as Record<string, unknown>).object : undefined
  const sessionId = typeof object === 'object' && object !== null ? (object as Record<string, unknown>).id : undefined
  return { eventId, type, sessionId: typeof sessionId === 'string' ? sessionId : undefined }
}

/**
 * Emails the owner once per paid session. Both paid events look up the live
 * session, so either one can find it paid first. Throws on failure, including a
 * session Stripe cannot find, so the event is redelivered.
 */
async function notifyPaidSession(
  sessionId: string,
  getSession: typeof getCheckoutSession,
  sendEmail: typeof sendProtonMailMessage,
): Promise<void> {
  const session = await getSession(sessionId)
  if (!session) throw new StripeError('not_found', `Stripe session ${sessionId} was not found`)
  if (session.paymentStatus !== 'paid') {
    console.info(`[stripe-webhook] session ${sessionId} is ${session.paymentStatus ?? 'missing its payment status'}; owner not notified`)
    return
  }
  if (isProcessed(sessionId)) {
    console.info(`[stripe-webhook] owner already notified of session ${sessionId}`)
    return
  }

  markProcessed(sessionId)
  try {
    await sendEmail({
      toEmail: ownerEmail(),
      toName: 'Advanced Digital Marketing',
      subject: `Stripe payment completed: ${session.clientReferenceId ?? session.id}`,
      textPart: sessionNotificationText(session),
    })
  } catch (error) {
    unmarkProcessed(sessionId)
    throw error
  }
  console.log(`[stripe-webhook] session ${sessionId} paid; owner notified`)
}
