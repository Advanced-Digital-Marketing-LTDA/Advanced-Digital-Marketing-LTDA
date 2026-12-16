/**
 * Mobile-number normalization for the contact form's SMS opt-in.
 *
 * Shared by the browser form and the server endpoint so both accept exactly
 * the same input. A number is returned in E.164 form (`+` and 8–15 digits) or
 * `undefined` when it cannot be read as one. A number typed without a country
 * code is read in the form's own locale: US (+1) on the English form, Brazil
 * (+55) on the Portuguese form. Brazilian numbers must have the mobile shape
 * (two-digit area code, then 9 and eight digits): SMS only reaches mobiles,
 * and the stricter shape refuses US-style numbers typed on the Portuguese form
 * instead of reading them as Brazilian.
 */
import type { Locale } from './locale'

/** Longest raw input accepted (formatting characters included). */
export const PHONE_INPUT_MAX_LENGTH = 32

const FORMATTING_RE = /[\s().-]/g
const INTERNATIONAL_RE = /^\+[1-9]\d{7,14}$/
const US_NATIONAL_RE = /^[2-9]\d{9}$/
const US_WITH_COUNTRY_RE = /^1[2-9]\d{9}$/
const BR_NATIONAL_RE = /^[1-9]{2}9\d{8}$/
const BR_WITH_COUNTRY_RE = /^55[1-9]{2}9\d{8}$/

function nationalToE164(digits: string, locale: Locale): string | undefined {
  if (locale === 'pt-BR') {
    if (BR_NATIONAL_RE.test(digits)) return `+55${digits}`
    if (BR_WITH_COUNTRY_RE.test(digits)) return `+${digits}`
    return undefined
  }
  if (US_NATIONAL_RE.test(digits)) return `+1${digits}`
  if (US_WITH_COUNTRY_RE.test(digits)) return `+${digits}`
  return undefined
}

/** E.164 form of a typed mobile number, or undefined when it is not valid. */
export function normalizePhone(raw: string, locale: Locale): string | undefined {
  if (raw.length > PHONE_INPUT_MAX_LENGTH) return undefined
  const compact = raw.replace(FORMATTING_RE, '')
  if (compact.startsWith('+')) return INTERNATIONAL_RE.test(compact) ? compact : undefined
  return nationalToE164(compact, locale)
}
