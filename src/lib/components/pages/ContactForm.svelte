<script lang="ts">
  import { page } from '$app/state'
  import { PAGE_COPY } from '$lib/constants'
  import { contactTopic } from '$lib/contact-topic'
  import { submitContactForm } from '$lib/client/contact'
  import { SMS_SUPPORT_EMAIL } from '$lib/legal-copy'
  import { LEGAL_ROUTES } from '$lib/legal-routes'
  import type { Locale } from '$lib/locale'
  import { normalizePhone, PHONE_INPUT_MAX_LENGTH } from '$lib/phone'

  let { locale }: { locale: Locale } = $props()

  let content = $derived(PAGE_COPY[locale].contact)

  let name = $state('')
  let email = $state('')
  let message = $state('')
  let consent = $state(false)
  let phone = $state('')
  let smsMarketing = $state(false)
  let smsTransactional = $state(false)
  let termsConsent = $state(false)
  let submitting = $state(false)
  let attempted = $state(false)
  let submissionError = $state<string | undefined>(undefined)
  let queryError = $derived(page.url.searchParams.get('error'))
  let errorMessage = $derived(attempted ? submissionError : queryError ? errorMessageFor(queryError) : undefined)
  // Success state: the visitor must check their inbox; the email is echoed
  // back so they know which address the link went to.
  let successEmail = $state<string | undefined>(undefined)
  let successHours = $state(72)
  // The E.164 number the visitor opted in with, echoed on the success screen.
  let successPhone = $state<string | undefined>(undefined)
  let disclosureOptOut = $derived(content.disclosureOptOut.replace('{support}', SMS_SUPPORT_EMAIL[locale]))
  // Native (no-JS) submission success: the server redirected back with
  // ?sent=1 (the address is not echoed in the URL, so the copy is generic).
  let sent = $derived(page.url.searchParams.get('sent') === '1' && !queryError)
  // Optional subject carried from a service-option CTA (?subject=… on the
  // contact route): it travels through the verification token and lands in
  // the owner notification so the lead names the requested service. The
  // server re-validates it; this is only the prefill.
  let subject = $derived(page.url.searchParams.get('subject')?.trim().slice(0, 120) || undefined)
  let topic = $derived(contactTopic(locale, subject))

  // Mirrors the server's linear shape check in $lib/server/checkout.ts.
  const EMAIL_RE = /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/

  function isValidName(value: string): boolean {
    const trimmed = value.trim()
    return trimmed.length >= 1 && trimmed.length <= 100
  }

  function errorMessageFor(code: string | undefined): string {
    switch (code) {
      case 'invalid_name':
        return content.invalidName
      case 'invalid_email':
        return content.invalidEmail
      case 'consent_required':
        return content.consentRequired
      case 'terms_required':
        return content.termsRequired
      case 'invalid_phone':
        return content.invalidPhone
      case 'phone_required':
        return content.phoneRequired
      case 'sms_consent_required':
        return content.smsConsentRequired
      case 'invalid_sms_consent':
        return content.invalidSmsConsent
      case 'invalid_message':
        return content.invalidMessage
      case 'rate_limited':
        return content.rateLimited
      // Configuration/upstream failures are all "not ready yet" for the
      // visitor; the server logs the specific code.
      case 'server_misconfigured':
      case 'missing_credentials':
      case 'unauthorized':
      case 'message_rejected':
      case 'api_error':
      case 'timeout':
      case 'invalid_response':
      case 'client_address_unavailable':
        return content.serverMisconfigured
      default:
        return content.genericError
    }
  }

  async function submit() {
    if (submitting) return
    attempted = true
    submissionError = undefined

    if (!isValidName(name)) {
      submissionError = content.invalidName
      return
    }
    if (!EMAIL_RE.test(email.trim())) {
      submissionError = content.invalidEmail
      return
    }
    if (!consent) {
      submissionError = content.consentRequired
      return
    }
    if (!termsConsent) {
      submissionError = content.termsRequired
      return
    }
    const wantsSms = smsMarketing || smsTransactional
    const typedPhone = phone.trim()
    if (!wantsSms && typedPhone) {
      submissionError = content.smsConsentRequired
      return
    }
    if (wantsSms && !typedPhone) {
      submissionError = content.phoneRequired
      return
    }
    const e164 = wantsSms ? normalizePhone(typedPhone, locale) : undefined
    if (wantsSms && !e164) {
      submissionError = content.invalidPhone
      return
    }

    submitting = true
    try {
      const result = await submitContactForm('/api/contact/submit', {
        name: name.trim(),
        email: email.trim(),
        consent: true,
        termsConsent: true,
        locale,
        ...(subject ? { subject } : {}),
        ...(message.trim() ? { message: message.trim() } : {}),
        ...(wantsSms ? { phone: typedPhone, smsMarketing, smsTransactional } : {}),
      })
      if (!result.ok) {
        submissionError = errorMessageFor(result.errorCode)
        return
      }
      successEmail = email.trim()
      successHours = result.expiresInHours
      successPhone = e164
    } catch (error) {
      // Fail loudly on the client log; keep the generic message user-facing.
      console.error('[contact] form submission failed', error)
      submissionError = content.genericError
    } finally {
      submitting = false
    }
  }
</script>

{#if sent || successEmail}
  <div class="contact-form__success" role="status">
    <p class="contact-form__success-title">{content.successTitle}</p>
    <p class="contact-form__success-lead">
      {successEmail
        ? content.successLead.replace('{email}', successEmail).replace('{hours}', String(successHours))
        : content.sentLead}
    </p>
    {#if successPhone}
      <p class="contact-form__success-lead">{content.successSms.replace('{phone}', successPhone)}</p>
    {/if}
  </div>
{:else}
  {#if !successEmail && !submitting}
    <noscript>
      <p class="contact-form__noscript" role="note">
        {content.noscript}
      </p>
    </noscript>
  {/if}
  {#if topic}<p class="contact-form__topic"><b>{content.topicLabel}:</b> {topic}</p>{/if}
  <!-- method/action give a server-handled fallback when JavaScript is off or
       hydration fails: the native POST goes to /api/contact/submit (which
       accepts urlencoded bodies), so the visitor's data never lands in the
       URL query string and the request still reaches the server. With JS on,
       the onsubmit handler below preventDefaults and runs the normal flow. -->
  <form
    class="contact-form"
    method="post"
    action="/api/contact/submit"
    onsubmit={(e) => { e.preventDefault(); submit() }}
    novalidate
  >
    <input type="hidden" name="locale" value={locale} />
    {#if subject}<input type="hidden" name="subject" value={subject} />{/if}
    <label class="contact-form__field">
      <span>{content.nameLabel}</span>
      <input
        type="text"
        name="name"
        autocomplete="name"
        maxlength="100"
        placeholder={content.namePlaceholder}
        value={name}
        oninput={(e) => (name = (e.currentTarget as HTMLInputElement).value)}
        disabled={submitting}
        aria-invalid={errorMessage === content.invalidName}
        aria-describedby={errorMessage === content.invalidName ? 'contact-form-error' : undefined}
      />
    </label>

    <label class="contact-form__field">
      <span>{content.emailLabel}</span>
      <input
        type="email"
        name="email"
        autocomplete="email"
        maxlength="254"
        placeholder={content.emailPlaceholder}
        value={email}
        oninput={(e) => (email = (e.currentTarget as HTMLInputElement).value)}
        disabled={submitting}
        aria-invalid={errorMessage === content.invalidEmail}
        aria-describedby={errorMessage === content.invalidEmail ? 'contact-form-error' : undefined}
      />
    </label>

    <label class="contact-form__field">
      <span>{content.messageLabel}</span>
      <!-- No maxlength: it would cut a pasted message without a word. The server answers invalid_message. -->
      <textarea
        name="message"
        rows="5"
        placeholder={content.messagePlaceholder}
        bind:value={message}
        disabled={submitting}
        aria-invalid={errorMessage === content.invalidMessage}
        aria-describedby={errorMessage === content.invalidMessage ? 'contact-form-error' : undefined}
      ></textarea>
    </label>

    <label class="contact-form__field">
      <span>{content.phoneLabel}</span>
      <input
        type="tel"
        name="phone"
        autocomplete="tel"
        inputmode="tel"
        maxlength={PHONE_INPUT_MAX_LENGTH}
        placeholder={content.phonePlaceholder}
        value={phone}
        oninput={(e) => (phone = (e.currentTarget as HTMLInputElement).value)}
        disabled={submitting}
        aria-invalid={errorMessage === content.invalidPhone || errorMessage === content.phoneRequired}
        aria-describedby={errorMessage === content.invalidPhone || errorMessage === content.phoneRequired ? 'contact-form-error' : 'contact-form-phone-hint'}
      />
      <small id="contact-form-phone-hint" class="contact-form__phone-hint">{content.phoneHint}</small>
    </label>

    <fieldset class="contact-form__group">
      <legend>{content.smsGroupLabel}</legend>
      <label class="contact-form__consent">
        <input
          type="checkbox"
          name="smsMarketing"
          checked={smsMarketing}
          onchange={(e) => (smsMarketing = (e.currentTarget as HTMLInputElement).checked)}
          disabled={submitting}
          aria-invalid={errorMessage === content.smsConsentRequired}
          aria-describedby={errorMessage === content.smsConsentRequired ? 'contact-form-error' : undefined}
        />
        <span><b>{content.smsMarketingTitle}</b><br />{content.smsMarketingLabel}</span>
      </label>
      <label class="contact-form__consent">
        <input
          type="checkbox"
          name="smsTransactional"
          checked={smsTransactional}
          onchange={(e) => (smsTransactional = (e.currentTarget as HTMLInputElement).checked)}
          disabled={submitting}
          aria-invalid={errorMessage === content.smsConsentRequired}
          aria-describedby={errorMessage === content.smsConsentRequired ? 'contact-form-error' : undefined}
        />
        <span><b>{content.smsTransactionalTitle}</b><br />{content.smsTransactionalLabel}</span>
      </label>
    </fieldset>

    <label class="contact-form__consent">
      <input
        type="checkbox"
        name="consent"
        checked={consent}
        onchange={(e) => (consent = (e.currentTarget as HTMLInputElement).checked)}
        disabled={submitting}
        aria-invalid={errorMessage === content.consentRequired}
        aria-describedby={errorMessage === content.consentRequired ? 'contact-form-error' : undefined}
      />
      <span>{content.consentLabel}</span>
    </label>

    <label class="contact-form__consent">
      <input
        type="checkbox"
        name="termsConsent"
        checked={termsConsent}
        onchange={(e) => (termsConsent = (e.currentTarget as HTMLInputElement).checked)}
        disabled={submitting}
        aria-invalid={errorMessage === content.termsRequired}
        aria-describedby={errorMessage === content.termsRequired ? 'contact-form-error' : undefined}
      />
      <span>
        {content.termsAgree} <a href={LEGAL_ROUTES.terms[locale]}>{content.termsLink}</a>
        {content.termsAnd} <a href={LEGAL_ROUTES.privacy[locale]}>{content.privacyLink}</a>.
      </span>
    </label>

    {#if errorMessage}
      <p id="contact-form-error" class="contact-form__error" role="alert">{errorMessage}</p>
    {/if}

    <button class="button button--solid" type="submit" disabled={submitting}>
      {submitting ? content.submitting : content.submit}
    </button>

    <p class="contact-form__disclosure">{content.disclosureRates}</p>
    <p class="contact-form__disclosure">{disclosureOptOut}</p>
    <p class="contact-form__disclosure">
      {content.disclosureMore} <a href={LEGAL_ROUTES.terms[locale]}>{content.termsLink}</a>
      {content.termsAnd} <a href={LEGAL_ROUTES.privacy[locale]}>{content.privacyLink}</a>.
    </p>
  </form>
{/if}
